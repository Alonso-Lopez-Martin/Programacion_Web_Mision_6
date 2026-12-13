import { revalidatePath } from 'next/cache';

// Estrategia de caché:
// - La portada (/) es estática: se genera en el build y se regenera bajo demanda.
// - /observaciones/** se renderiza en cada petición (filtros, fichas) sobre la instantánea
//   en memoria de lib/observations, que ya se invalida al escribir.
// Tras cualquier alta, corrección o borrado, los Route Handlers llaman aquí para que la
// portada y la sección (layout con su cabecera, galería y fichas) se regeneren en la
// siguiente visita. En la pestaña que hizo el cambio, router.refresh() actualiza la vista actual.
export function revalidateArchive() {
  revalidatePath('/');
  revalidatePath('/observaciones', 'layout');
}
