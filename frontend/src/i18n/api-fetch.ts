const RETRY_DELAYS_MS = [1000, 2000, 4000, 8000];

/** The proxy limits requests per address and answers 429 during a build. Wait and retry instead of rendering a page without its data. */
export async function apiFetch(url: string, init?: RequestInit, delays: readonly number[] = RETRY_DELAYS_MS): Promise<Response> {
  let response = await fetch(url, init);
  for (const delay of delays) {
    if (response.status !== 429) break;
    await new Promise((resolve) => setTimeout(resolve, delay));
    // React repeats the remembered answer for an identical request in one render; a signal makes it a new request.
    response = await fetch(url, { ...init, signal: new AbortController().signal });
  }
  return response;
}
