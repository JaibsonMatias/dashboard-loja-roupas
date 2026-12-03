export function criarApiFetch(options: {
    fetchImpl: typeof fetch;
    getToken: () => string | null;
    onUnauthorized?: (response: Response) => void;
}): (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;
