import { SectionHeader } from '@/components/layout/SectionHeader';

// Layout anidado de la sección: cabecera compartida (estado del archivo) para la galería,
// la ficha y el formulario.
export default function ObservacionesLayout({ children }: LayoutProps<'/observaciones'>) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6">
      <SectionHeader />
      {children}
    </div>
  );
}
