export function resolveMediaUrl(uri: string): string {
  return new URL(uri).toString();
}
