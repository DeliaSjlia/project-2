export const mockItalianFindMissingWordExercise = [
  {
    id: "it-cloze-greetings", groupId: "it-beginner-greetings", title: "Una nuova amica",
    text: "È mattina ed entro in classe. Saluto l'insegnante: «{{0}}!». Una ragazza mi chiede: «Come ti {{1}}?». Le dico il mio nome e parliamo un po'. Quando torno a casa, saluto tutti: «A {{2}}!». Sono felice di avere una nuova amica.",
    gaps: [
      { answer: "Buongiorno", options: ["Buonanotte", "Buongiorno"] },
      { answer: "chiami", options: ["chiami", "mangi"] },
      { answer: "domani", options: ["pane", "domani"] },
    ],
  },
  {
    id: "it-cloze-food", groupId: "it-beginner-food", title: "Al bar",
    text: "Entro in un bar con mia sorella. Ho sete e chiedo un bicchiere d'{{0}}. Mia sorella ha fame e ordina un panino al {{1}}. Dopo aver mangiato, chiamiamo il cameriere: «Il {{2}}, per favore». Paghiamo e torniamo a casa.",
    gaps: [
      { answer: "acqua", options: ["acqua", "pane"] },
      { answer: "formaggio", options: ["caffè", "formaggio"] },
      { answer: "conto", options: ["conto", "tavolo"] },
    ],
  },
  {
    id: "it-cloze-travel", groupId: "it-medium-travel", title: "Un viaggio a Firenze",
    text: "Domani vado a Firenze in treno. Prima controllo l'{{0}} per sapere a che ora parte. Poi compro un {{1}} di andata e ritorno. Alla stazione cerco il {{2}} da cui parte il mio treno. A Firenze dormo in un albergo dove ho già una {{3}} a mio nome.",
    gaps: [
      { answer: "orario", options: ["indirizzo", "orario", "arrivo"] },
      { answer: "biglietto", options: ["biglietto", "binario", "bagaglio"] },
      { answer: "binario", options: ["passaporto", "soggiorno", "binario"] },
      { answer: "prenotazione", options: ["partenza", "prenotazione", "valigia"] },
    ],
  },
  {
    id: "it-cloze-routine", groupId: "it-medium-routine", title: "Una giornata di lavoro",
    text: "Ogni mattina mi {{0}} alle sette e faccio la doccia. Prima di uscire, faccio {{1}} con caffè e pane. Lavoro fino alle cinque, poi faccio la {{2}} al supermercato. La sera sono stanco, quindi vado a {{3}} presto per riposare otto ore.",
    gaps: [
      { answer: "alzo", options: ["addormento", "corico", "alzo"] },
      { answer: "colazione", options: ["cena", "colazione", "merenda"] },
      { answer: "spesa", options: ["spesa", "doccia", "pausa"] },
      { answer: "letto", options: ["scuola", "lavoro", "letto"] },
    ],
  },
  {
    id: "it-cloze-opinions", groupId: "it-hard-opinions", title: "Una città per tutti",
    text: "Alla riunione del quartiere discutiamo del traffico. Non credo che costruire altre strade {{0}} la soluzione migliore. È necessario che il comune {{1}} i trasporti pubblici. Alcuni vicini usano sempre l'auto perché l'autobus non {{2}} vicino a casa loro. Per questo propongo che si {{3}} nuove linee. Cerchiamo una soluzione che {{4}} l'inquinamento senza isolare nessuno. È fondamentale che tutti {{5}} partecipare al dibattito.",
    gaps: [
      { answer: "sia", options: ["è", "sarà", "sia", "sarebbe"] },
      { answer: "migliori", options: ["migliori", "migliora", "migliorerà", "migliorerebbe"] },
      { answer: "passa", options: ["passare", "passando", "passato", "passa"] },
      { answer: "creino", options: ["creano", "creino", "crearono", "creerebbero"] },
      { answer: "riduca", options: ["riduce", "ridurrà", "riduca", "riduceva"] },
      { answer: "possano", options: ["possano", "possono", "potranno", "potevano"] },
    ],
  },
  {
    id: "it-cloze-hypotheticals", groupId: "it-hard-hypotheticals", title: "Un anno all'estero",
    text: "Se {{0}} la possibilità di vivere un anno all'estero, sceglierei il Canada. Mi piacerebbe che mia sorella mi {{1}} durante le vacanze. Prima di trasferirmi, cercherei un lavoro che mi {{2}} di conoscere la gente del posto. Se avessi già risparmiato abbastanza, {{3}} comprato il biglietto ieri. Magari tutto {{4}} bene! Continuerò a studiare affinché la lingua non {{5}} un ostacolo.",
    gaps: [
      { answer: "avessi", options: ["avrò", "ho", "avevo", "avessi"] },
      { answer: "visitasse", options: ["visita", "visitasse", "visiterà", "visiterebbe"] },
      { answer: "permettesse", options: ["permettesse", "permette", "permetterà", "permetteva"] },
      { answer: "avrei", options: ["avrò", "avevo", "avrei", "abbia"] },
      { answer: "andasse", options: ["va", "andrà", "andrebbe", "andasse"] },
      { answer: "sia", options: ["sarà", "sia", "è", "era"] },
    ],
  },
].map((item) => ({ ...item, sourceLanguage: "de", targetLanguage: "it" }));
