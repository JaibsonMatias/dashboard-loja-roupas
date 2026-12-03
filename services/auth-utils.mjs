export function lerToken(storage, key) {
    return storage.getItem(key);
}

export function removerToken(storage, key) {
    storage.removeItem(key);
}

export function criarHeadersAutenticados(headers, token) {
    const resultado = new Headers(headers);
    if (token) {
        resultado.set("Authorization", `Bearer ${token}`);
    }
    return resultado;
}
