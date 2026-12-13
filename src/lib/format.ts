// "1 captura validada" / "3 capturas validadas". El plural por defecto añade una «s».
export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
