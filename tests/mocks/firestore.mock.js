// Minimal stand-in for "firebase/firestore" reads. Tests fill `firestoreMock`.
export const firestoreMock = {
  collections: {},
  reads: [],
  failNextRead: false,
  reset() {
    this.collections = {};
    this.reads = [];
    this.failNextRead = false;
  },
};

export function collection(_db, name) {
  return { name };
}

export function where(field, op, value) {
  return { field, op, value };
}

export function query(reference, condition) {
  return { ...reference, condition };
}

export async function getDocs({ name, condition }) {
  firestoreMock.reads.push(`${name} ${condition.field} ${condition.op} ${condition.value}`);
  if (firestoreMock.failNextRead) {
    firestoreMock.failNextRead = false;
    throw new Error('offline');
  }
  const docs = (firestoreMock.collections[name] ?? [])
    .filter((entry) => entry[condition.field] === condition.value)
    .map(({ id, ...data }) => ({ id, data: () => data }));
  return { docs };
}
