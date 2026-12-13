// Punto de entrada del acceso a datos. Páginas y Route Handlers importan siempre de aquí:
// - storage.ts   → lectura/escritura del archivo y cola de escritura atómica
// - snapshot.ts  → instantánea en memoria invalidada al escribir
// - queries.ts   → consultas (lista, galería, ficha por slug o id, imagen)
// - mutations.ts → altas, correcciones y borrados
export { isReadOnlyError, ReadOnlyStorageError, StorageReadError } from './storage';
export {
  filterByCategory,
  getGallery,
  getObservation,
  getObservationImage,
  listObservations,
  resolveObservationForRequest,
  resolveObservationParam,
  type ImageResult,
} from './queries';
export { createObservation, deleteObservation, updateObservation, type UpdateResult } from './mutations';
