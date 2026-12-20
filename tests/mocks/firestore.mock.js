// Minimal stand-in for "firebase/firestore". Tests fill `firestoreMock`.
export const firestoreMock = {
  collections: {},
  reads: [],
  failNextRead: false,
  writes: [],
  subscriptions: [],
  reset() {
    this.collections = {};
    this.reads = [];
    this.failNextRead = false;
    this.writes = [];
    this.subscriptions = [];
  },
};

export function collection(_db, ...path) {
  return { name: path.join('/') };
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

export function doc(_db, ...path) {
  return { name: path.join('/') };
}

export function serverTimestamp() {
  return 'server-timestamp';
}

export async function addDoc({ name }, data) {
  firestoreMock.writes.push({ type: 'add', name, data });
  return { id: 'new-id' };
}

export function deleteField() {
  return 'delete-field';
}

export async function updateDoc({ name }, data) {
  firestoreMock.writes.push({ type: 'update', name, data });
}

export async function deleteDoc({ name }) {
  firestoreMock.writes.push({ type: 'delete', name });
}

// Tests send snapshots and errors through the recorded callbacks.
export function onSnapshot(reference, onNext, onError) {
  const subscription = { reference, onNext, onError, active: true };
  firestoreMock.subscriptions.push(subscription);
  return () => { subscription.active = false; };
}
