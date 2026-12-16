export async function apiRequest<T>(url: string, init: RequestInit = {}): Promise<T> {
  const isForm = init.body instanceof FormData;
  const response = await fetch(url, {
    ...init,
    headers: isForm
      ? init.headers
      : { "Content-Type": "application/json", ...(init.headers ?? {}) },
  });
  const data = (await response.json().catch(() => ({}))) as { error?: string } & T;
  if (!response.ok) {
    throw new Error(data.error || "Došlo je do greške. Pokušajte ponovo.");
  }
  return data;
}
