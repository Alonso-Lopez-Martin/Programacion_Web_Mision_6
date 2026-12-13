'use client';

// Cliente: lee el archivo con las APIs del navegador (createImageBitmap + canvas) y lo
// comprime antes de pasarlo a React Hook Form.
import { ImageUp, LoaderCircle } from 'lucide-react';
import { useState, type DragEvent, type RefCallback } from 'react';
import { ObservationImage } from '@/components/observations/ObservationImage';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import { compressImage, formatBytes, MAX_UPLOAD_BYTES, type CompressedImage } from '@/lib/image/compressImage';

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

interface ImageDropzoneProps {
  name: string;
  value: string;
  onChange: (dataUrl: string) => void;
  onBlur: () => void;
  inputRef: RefCallback<HTMLInputElement>;
  errorMessage?: string;
}

export function ImageDropzone({ name, value, onChange, onBlur, inputRef, errorMessage }: ImageDropzoneProps) {
  const [fileError, setFileError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<(CompressedImage & { originalBytes: number }) | null>(null);

  const inputId = `field-${name}`;
  const error = fileError ?? errorMessage;
  const errorId = `error-${name}`;
  const statusId = `status-${name}`;

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setFileError('El archivo no es una imagen JPG, PNG o WebP.');
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setFileError(`La imagen pesa ${formatBytes(file.size)}: el máximo es 4 MB.`);
      return;
    }
    setFileError(null);
    setProcessing(true);
    try {
      const compressed = await compressImage(file);
      setResult({ ...compressed, originalBytes: file.size });
      onChange(compressed.dataUrl);
    } catch {
      setFileError('No se pudo procesar la imagen. Prueba con otro archivo.');
    } finally {
      setProcessing(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    void handleFile(event.dataTransfer.files[0]);
  }

  return (
    <div className="flex flex-col gap-3">
      <span className="text-sm font-medium text-ink">Fotografía astronómica *</span>
      <label
        htmlFor={inputId}
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
        className={cn(
          'flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-border-strong bg-surface px-4 py-8 text-center transition-colors hover:border-brand has-focus-visible:border-brand has-focus-visible:ring-2 has-focus-visible:ring-brand/40',
          error && 'border-danger',
        )}
      >
        {processing ? (
          <LoaderCircle aria-hidden="true" className="size-8 animate-spin text-brand" />
        ) : (
          <ImageUp aria-hidden="true" className="size-8 text-brand" />
        )}
        <span className="font-medium">Pulsa o arrastra aquí tu astrofotografía</span>
        <span className="text-xs text-ink-muted">JPG, PNG o WebP · máx. 4 MB · se redimensiona a 1600 px y se comprime</span>
        <input
          id={inputId}
          name={name}
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(',')}
          onChange={(event) => void handleFile(event.target.files?.[0])}
          onBlur={onBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={[error ? errorId : null, statusId].filter(Boolean).join(' ')}
          className="sr-only"
        />
      </label>

      <p id={statusId} role="status" className="text-xs text-ink-muted">
        {processing && 'Comprimiendo la imagen…'}
        {!processing && value && result &&
          `Lista para enviar: ${result.width}×${result.height} px, ${formatBytes(result.originalBytes)} → ${formatBytes(result.bytes)}.`}
      </p>

      {value && (
        <div className="flex flex-wrap items-end gap-4">
          <ObservationImage src={value} alt="Vista previa de la captura" sizes="12rem" className="aspect-4/3 w-48 max-w-full rounded-lg border border-border" />
          <Button
            variant="ghost"
            onClick={() => {
              setResult(null);
              onChange('');
            }}
          >
            Quitar imagen
          </Button>
        </div>
      )}

      {error && (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
