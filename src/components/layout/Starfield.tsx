// Fondo decorativo de estrellas hecho solo con gradientes: no añade imágenes ni JavaScript.
export function Starfield() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--color-nebula),transparent_60%)] opacity-40" />
      <div className="absolute inset-0 bg-[radial-gradient(var(--color-starlight)_0.0625rem,transparent_0.0625rem)] bg-size-[4.5rem_4.5rem] opacity-25" />
      <div className="absolute inset-0 animate-twinkle bg-[radial-gradient(var(--color-brand)_0.0625rem,transparent_0.0625rem)] bg-size-[7rem_7rem] bg-position-[2rem_3rem] opacity-50" />
    </div>
  );
}
