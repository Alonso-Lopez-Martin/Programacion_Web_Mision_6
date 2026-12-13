import Link from 'next/link';
import { Alert } from '@/components/ui/Alert';

export function UnknownCategoryNotice({ value }: { value: string }) {
  return (
    <Alert tone="warning" role="status">
      La categoría «{value}» no existe, así que se muestran todas las capturas. Elige una de la lista o{' '}
      <Link href="/observaciones" className="font-semibold underline underline-offset-2">
        quita el filtro
      </Link>
      .
    </Alert>
  );
}
