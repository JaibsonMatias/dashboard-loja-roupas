export function lerToken(storage: Pick<Storage, "getItem">, key: string): string | null;
export function removerToken(storage: Pick<Storage, "removeItem">, key: string): void;
export function criarHeadersAutenticados(headers: HeadersInit | undefined, token: string | null): Headers;
export function realizarLogin<T extends { token: string }>(options: {
    fetchImpl: typeof fetch;
    apiUrl: string;
    username: string;
    password: string;
    storage: Pick<Storage, "setItem">;
    tokenKey: string;
}): Promise<T>;
