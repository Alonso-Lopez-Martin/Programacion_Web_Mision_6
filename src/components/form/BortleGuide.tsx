const LEVELS = [
  { range: '1–2', text: 'Cielo virgen: la Vía Láctea proyecta sombras.' },
  { range: '3–4', text: 'Rural: se ve la Vía Láctea con detalle.' },
  { range: '5–6', text: 'Periferia: la Vía Láctea apenas se intuye.' },
  { range: '7–9', text: 'Ciudad: solo planetas y estrellas brillantes.' },
];

export function BortleGuide() {
  return (
    <aside aria-labelledby="guia-bortle" className="flex h-fit flex-col gap-4 rounded-panel border border-border bg-surface-card/70 p-5 lg:sticky lg:top-24">
      <h2 id="guia-bortle" className="font-display text-lg font-semibold">
        Guía rápida de la escala Bortle
      </h2>
      <ul className="flex flex-col gap-3 text-sm">
        {LEVELS.map((level) => (
          <li key={level.range} className="flex gap-3">
            <span className="w-12 shrink-0 font-display font-bold text-brand">{level.range}</span>
            <span className="text-ink-muted">{level.text}</span>
          </li>
        ))}
      </ul>
      <p className="border-t border-border pt-4 text-xs leading-relaxed text-ink-muted">
        Reglas que comprueba el formulario: con smartphone, máximo 60 s de exposición; en cielo profundo con Bortle
        mayor que 7, mínimo 30 s.
      </p>
    </aside>
  );
}
