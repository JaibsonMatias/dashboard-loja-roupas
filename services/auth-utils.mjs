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

export async function realizarLogin({
    fetchImpl,
    apiUrl,
    username,
    password,
    storage,
    tokenKey,
}) {
    const resposta = await fetchImpl(`${apiUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
    });

    if (!resposta.ok) {
        throw new Error("Usuário ou senha inválidos.");
    }

    const dados = await resposta.json();
    if (
        !dados ||
        typeof dados !== "object" ||
        typeof dados.token !== "string" ||
        dados.token.trim().length === 0
    ) {
        throw new Error("A API retornou uma resposta de autenticação inválida.");
    }

    storage.setItem(tokenKey, dados.token);
    return dados;
}
