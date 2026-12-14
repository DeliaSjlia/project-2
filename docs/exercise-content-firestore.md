# Exercise content in Firestore

The exercises (learning groups, vocabulary, translations, cloze texts) are
loaded from Firestore. **Firestore is the master of the content.** There is no
copy in the app code.

| Command | Does |
| --- | --- |
| `npm run content:add` | adds new items, never changes existing ones |
| `npm run content:export` | writes all content to `content-backup/exercise-content.json` |
| `npm run content:restore` | writes a backup back to Firestore |

The tests use a small frozen extract in `tests/fixtures/exerciseContent.json`
(12 learning groups, 46 items). It does not follow changes in Firestore, so tests
that rely on specific IDs stay stable. Add an entry there only when a test needs it.

## Data model

```
learningGroups/{groupId}  title, difficulty, sourceLanguage, targetLanguage, order
exerciseItems/{itemId}    type: "vocabulary" | "translation" | "missingWord",
                          groupId, sourceLanguage, targetLanguage, order,
                          + the fields of that type (e.g. prompt, acceptedAnswers, hiragana)
```

A `missingWord` item is a cloze text: a short passage with several gaps, each
filled from a dropdown.

```json
{
  "title": "Al bar",
  "text": "Ho sete e chiedo un bicchiere d'{{0}}. Poi chiedo il {{1}}.",
  "gaps": [
    { "answer": "acqua", "options": ["acqua", "pane"] },
    { "answer": "conto", "options": ["conto", "tavolo"] }
  ]
}
```

`{{N}}` marks gap N in `text`. Japanese cloze texts add `kanjiReadings`
(`{ "京都": "きょうと" }`, for every kanji word in title and text) and, per gap,
`readings` for options with kanji (`{ "切符": "きっぷ" }`).

- Document IDs are readable and numbered per language and type
  (e.g. `es-001`, `translation-003`, `ja-t-003`); cloze texts are named by
  topic (e.g. `it-cloze-food`), so give them an `id` when you add one.
- `order` is the position within the exercise list of that language and type.
  The languages always match the item's learning group.
- The app loads one language at a time (two queries, about 40 reads) and keeps it
  in memory for the rest of the visit. See `src/services/exerciseContentService.js`.
- Conversion and validation live in `src/utils/exerciseContent.js`, shared by the
  app and the scripts in `scripts/`.

## Content rules

`content:add` and `content:restore` refuse content that breaks these rules
(`validateExerciseContent` in `src/utils/exerciseContent.js`):

- unique IDs, an existing learning group, all required fields of the type filled
- cloze texts mark the gaps `{{0}}`, `{{1}}`, … once each and in order, one per
  entry in `gaps`; each gap has at least two different options, the answer among them
- Japanese translations have `acceptedRomaji`
- Japanese vocabulary and translations with kanji have a `hiragana` reading
- Japanese cloze texts have a reading for every kanji word in title and text
  (`kanjiReadings`) and for every option with kanji (`readings` of the gap)
- readings contain no kanji

`content:export` and `content:restore` also warn, without refusing, when learners
would miss something: a difficulty of a language without any learning group, or a
group without items of one exercise type (it is hidden in that exercise).

## Access

Anyone may read the content (guests can practise). Nobody can write it from the
app; only the scripts can, because the Admin SDK bypasses the rules.

## First setup (once)

- [ ] **Check the existing rules.** Firebase console → Firestore Database → Rules.
      Compare them with `firestore.rules` in this repo. Deploying (next step)
      replaces the rules in the console completely, so anything that exists only
      in the console must first be added to `firestore.rules`.
- [ ] **Deploy the rules:** `npm run deploy:rules`.
      The first time, `npx firebase-tools login` opens a browser to sign in with
      a Google account that has access to the project `vocabee-72079`.
- [ ] **Download a service account key.** Firebase console → Project settings →
      Service accounts → "Generate new private key". Save the JSON file
      **outside this repository**, e.g. `~/firebase-keys/`. Anyone with this file
      has full access to the project: never commit it, never share it in chat.
- [ ] **Point the scripts at the key:** copy `.env.content.example` to
      `.env.content.local` and enter the absolute path to the key file.
      `.env.content.local` is ignored by git.
- [ ] **Compare the backup with Firestore:** `npm run content:export`, then
      `git diff content-backup/`. The committed backup was made from the former
      `src/data` files; the export replaces it with what is really in Firestore.
      Commit the result.
- [ ] **Empty database only** (new project, emulator): `npm run content:restore`
      writes 18 learning groups and 93 exercise items from the backup.

## Adding items

`content:add` only creates new documents. It never changes or deletes an existing
one. It reads the current content first and fills in for you:

- **ID:** the next number of that language and type (`es-015` → `es-016`,
  `ja-t-012` → `ja-t-013`). Use `--id` to choose one yourself.
- **order:** the end of the list, so the new item comes last in its exercise.
- **type, languages:** from `--type` and the learning group.

```sh
# Vocabulary
npm run content:add -- --type vocabulary --group es-beginner-food \
  --sourceText "das Haus" --targetText "la casa" --dry-run

# Translation: repeat --acceptedAnswers for each accepted answer
npm run content:add -- --type translation --group es-beginner-food \
  --prompt "Ich möchte Brot." --acceptedAnswers "Quiero pan" --acceptedAnswers "Yo quiero pan"

```

With `--dry-run` the script shows the documents it would write and writes nothing.
Run without it to add them. Japanese items also take `--hiragana` and
`--acceptedRomaji`. `npm run content:add` without arguments lists all fields.

**Cloze texts** (`missingWord`) have gaps with options, which do not fit on the
command line: add them from a JSON file (see below), e.g.

```json
[{
  "type": "missingWord", "groupId": "it-beginner-food", "id": "it-cloze-market",
  "title": "Al mercato",
  "text": "Compro le {{0}} e un chilo di {{1}}.",
  "gaps": [
    { "answer": "mele", "options": ["mele", "scarpe"] },
    { "answer": "pane", "options": ["libri", "pane"] }
  ]
}]
```

**Many items at once:** put them in a JSON file (an array of objects with `type`,
`groupId` and the fields above) and run `npm run content:add -- --file new-items.json`.
All items are checked first and written in one batch: if one of them is invalid,
none is added.

Users who already have the app open see new items after a reload.

## Changing or deleting items

Change or delete single documents in the Firebase console (Firestore Database →
`exerciseItems`). The console does not check anything, so take a backup first and
keep the field names and types (`acceptedAnswers` stays an array).

Export afterwards and commit the backup, so the change is in git as well.

## Backups

```sh
npm run content:export                        # → content-backup/exercise-content.json
npm run content:export -- --out ~/backup.json # other file
```

The export contains every learning group and exercise item, sorted by ID and
field name. Commit `content-backup/exercise-content.json` after each export: git
then keeps the history, and the diff shows exactly what changed in Firestore.

Take an export before you edit in the console and after adding items, and from
time to time otherwise (e.g. once a week while the content is still growing).
If Firestore holds no content, the export stops without overwriting the file.
If the content breaks a rule (e.g. after an edit in the console), the export is
still written, but lists the problems: fix them in the console, because
`content:restore` refuses such a backup.

## Restoring

```sh
npm run content:restore:check                     # compare only, writes nothing
npm run content:restore                           # from content-backup/exercise-content.json
npm run content:restore -- --file ~/backup.json   # from another backup
```

The restore validates the backup first. Then it compares it with Firestore and
writes only documents that are missing or differ; it lists them as "create" and
"overwrite". To restore an older state, check out the backup from git first, e.g.
`git show <commit>:content-backup/exercise-content.json > ~/old-backup.json`.

Documents that exist in Firestore but not in the backup (e.g. items added after the
export) are kept and listed. Add `--delete-extra` to delete them as well. Always run
the check first: a restore overwrites changes made in Firestore since the export.

## Troubleshooting

| Message | Cause |
| --- | --- |
| `GOOGLE_APPLICATION_CREDENTIALS is not set` | `.env.content.local` is missing or has no key path. |
| `The backup … is invalid` | The listed entries need fixing in the backup file; nothing was restored. |
| `Nothing was added:` (content:add) | The listed items need fixing; nothing was written. |
| `An ID was taken in the meantime` | Someone else added items at the same time. Run the command again. |
| `Die Übungen konnten nicht geladen werden.` (in the app) | Rules not deployed, no network, or no content in Firestore yet. The browser console shows the Firestore error. |
