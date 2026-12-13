import { SectionHeader } from '@/components/layout/SectionHeader';

// Layout anidado de la sección: cabecera compartida (migas + estado del archivo) para
// galería, ficha y formulario. Las migas llegan del slot paralelo @breadcrumbs, porque
// solo cada ruta conoce su último elemento (p. ej. el título de la ficha).
export default function ObservacionesLayout({ children, breadcrumbs }: LayoutProps<'/observaciones'>) {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6">
      <SectionHeader breadcrumbs={breadcrumbs} />
      {children}
    </div>
  );
}
