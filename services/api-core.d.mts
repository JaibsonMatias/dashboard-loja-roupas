export function criarApiFetch(options: {
    fetchImpl: typeof fetch;
    getToken: () => string | null;
    onUnauthorized?: (response: Response) => void;
}): (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

export function lerMensagemErro(resposta: Response, fallback: string): Promise<string>;
