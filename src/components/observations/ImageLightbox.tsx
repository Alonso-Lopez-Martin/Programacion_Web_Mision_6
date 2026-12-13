'use client';

// Cliente: abre la foto a pantalla completa. Usa <dialog> nativo con showModal(), que
// bloquea el resto de la página (el foco no puede salir), cierra con Escape y devuelve
// el foco al botón que lo abrió.
import { Expand, X } from 'lucide-react';
import { useRef } from 'react';
import { Button } from '@/components/ui/Button';

interface ImageLightboxProps {
  src: string;
  alt: string;
  title: string;
}

export function ImageLightbox({ src, alt, title }: ImageLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();

  return (
    <>
      <Button variant="secondary" className="w-fit" onClick={() => dialogRef.current?.showModal()}>
        <Expand aria-hidden="true" className="size-4" />
        Ver a tamaño completo
      </Button>
      <dialog
        ref={dialogRef}
        aria-label={`Foto completa: ${title}`}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className="m-auto max-h-[95dvh] max-w-[95vw] overflow-hidden rounded-panel border border-border-strong bg-space p-0 text-ink backdrop:bg-space/90 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3">
          <p className="font-display font-semibold">{title}</p>
          <Button variant="ghost" className="px-3" autoFocus onClick={close}>
            <X aria-hidden="true" className="size-4" />
            Cerrar (Esc)
          </Button>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- data URL a tamaño natural, sin dimensiones conocidas */}
        <img src={src} alt={alt} className="block max-h-[calc(95dvh-4rem)] w-auto max-w-full object-contain" />
      </dialog>
    </>
  );
}
