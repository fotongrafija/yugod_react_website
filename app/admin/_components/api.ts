export async function apiRequest<T>(url: string, init: RequestInit = {}): Promise<T> {
  const isForm = init.body instanceof FormData;
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: isForm
        ? init.headers
        : { "Content-Type": "application/json", ...(init.headers ?? {}) },
    });
  } catch {
    throw new Error("Nema veze sa serverom. Proverite da li je sajt pokrenut i pokušajte ponovo.");
  }
  const data = (await response.json().catch(() => null)) as ({ error?: string } & T) | null;
  if (!response.ok) {
    if (data?.error) throw new Error(data.error);
    throw new Error(
      `Server je vratio grešku (${response.status}). Proverite konzolu servera za detalje.`,
    );
  }
  return data as T;
}
