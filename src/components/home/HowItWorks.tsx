import { Camera, ShieldCheck, Telescope } from 'lucide-react';

const STEPS = [
  {
    icon: Camera,
    title: 'Captura y comprime',
    text: 'Eliges tu foto (hasta 4 MB) y el navegador la redimensiona y comprime antes de enviarla.',
  },
  {
    icon: ShieldCheck,
    title: 'Validación doble',
    text: 'El mismo esquema Zod revisa los datos en el formulario y otra vez en el servidor, con reglas astrofísicas cruzadas.',
  },
  {
    icon: Telescope,
    title: 'Archivo abierto',
    text: 'La captura se publica con su telemetría. Tu correo y tu teléfono se quedan en el servidor.',
  },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="como-funciona" className="flex flex-col gap-6">
      <h2 id="como-funciona" className="font-display text-2xl font-bold sm:text-3xl">
        Cómo funciona la red
      </h2>
      <ol className="grid gap-4 md:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, text }, index) => (
          <li key={title} className="flex flex-col gap-3 rounded-panel border border-border bg-surface-card/70 p-5">
            <span className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-brand/15 text-brand">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <span className="font-display text-sm text-ink-muted">Paso {index + 1}</span>
            </span>
            <h3 className="font-display text-lg font-semibold">{title}</h3>
            <p className="text-sm leading-relaxed text-ink-muted">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
