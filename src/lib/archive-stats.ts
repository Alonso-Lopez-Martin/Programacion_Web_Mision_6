import type { Category } from '@/lib/catalog';
import type { PublicObservation } from '@/lib/schemas/observationSchema';

type StatsInput = Pick<PublicObservation, 'category' | 'country' | 'bortleScale' | 'exposureSeconds'>;

export function countByCategory(observations: StatsInput[]): Partial<Record<Category, number>> {
  const counts: Partial<Record<Category, number>> = {};
  for (const { category } of observations) counts[category] = (counts[category] ?? 0) + 1;
  return counts;
}

export interface ArchiveStats {
  total: number;
  countries: number;
  categories: number;
  averageBortle: number | null;
  totalExposureSeconds: number;
}

export function getArchiveStats(observations: StatsInput[]): ArchiveStats {
  const total = observations.length;
  const bortleSum = observations.reduce((sum, obs) => sum + obs.bortleScale, 0);
  return {
    total,
    countries: new Set(observations.map((obs) => obs.country.trim().toLowerCase())).size,
    categories: Object.keys(countByCategory(observations)).length,
    averageBortle: total === 0 ? null : Math.round((bortleSum / total) * 10) / 10,
    totalExposureSeconds: observations.reduce((sum, obs) => sum + obs.exposureSeconds, 0),
  };
}
