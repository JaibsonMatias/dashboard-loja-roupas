import { criarHeadersAutenticados } from "./auth-utils.mjs";

export function criarApiFetch({ fetchImpl, getToken, onUnauthorized }) {
    return async function apiFetch(input, init = {}) {
        const headers = criarHeadersAutenticados(init.headers, getToken());
        const resposta = await fetchImpl(input, { ...init, headers });

        if (resposta.status === 401 && onUnauthorized) {
            onUnauthorized(resposta);
        }

        return resposta;
    };
}
