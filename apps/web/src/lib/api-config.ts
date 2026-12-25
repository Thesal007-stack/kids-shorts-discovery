export function getApiBaseUrl(): string {
  const base = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api/v1';
  return base.replace(/\/$/, '');
}
