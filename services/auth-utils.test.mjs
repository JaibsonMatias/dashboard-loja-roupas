import test from "node:test";
import assert from "node:assert/strict";
import {
    criarHeadersAutenticados,
    lerToken,
    removerToken,
    realizarLogin,
} from "./auth-utils.mjs";

function criarStorageInicial(token = null) {
    const dados = new Map(token ? [["access_token", token]] : []);
    return {
        getItem: (chave) => dados.get(chave) ?? null,
        setItem: (chave, valor) => dados.set(chave, valor),
        removeItem: (chave) => dados.delete(chave),
    };
}

test("lê o token salvo no armazenamento", () => {
    assert.equal(lerToken(criarStorageInicial("jwt-teste"), "access_token"), "jwt-teste");
});

test("retorna null quando não existe token", () => {
    assert.equal(lerToken(criarStorageInicial(), "access_token"), null);
});

test("remove o token do armazenamento", () => {
    const storage = criarStorageInicial("jwt-teste");
    removerToken(storage, "access_token");
    assert.equal(lerToken(storage, "access_token"), null);
});

test("adiciona o Bearer token sem perder headers existentes", () => {
    const headers = criarHeadersAutenticados(
        { "Content-Type": "application/json", "X-Request-Id": "123" },
        "jwt-teste"
    );
    assert.equal(headers.get("Authorization"), "Bearer jwt-teste");
    assert.equal(headers.get("Content-Type"), "application/json");
    assert.equal(headers.get("X-Request-Id"), "123");
});

test("não adiciona Authorization quando não existe token", () => {
    const headers = criarHeadersAutenticados({ Accept: "application/json" }, null);
    assert.equal(headers.has("Authorization"), false);
    assert.equal(headers.get("Accept"), "application/json");
});

test("envia credenciais de login e armazena o JWT retornado", async () => {
    const storage = criarStorageInicial();
    let chamada;
    const resposta = new Response(JSON.stringify({
        token: "jwt-retornado",
        tokenType: "Bearer",
        expiresInSeconds: 3600,
        username: "admin",
    }), { status: 200, headers: { "Content-Type": "application/json" } });

    const resultado = await realizarLogin({
        fetchImpl: async (...args) => {
            chamada = args;
            return resposta;
        },
        apiUrl: "http://localhost:8080",
        username: "admin",
        password: "senha-teste",
        storage,
        tokenKey: "access_token",
    });

    assert.equal(chamada[0], "http://localhost:8080/auth/login");
    assert.equal(chamada[1].method, "POST");
    assert.equal(chamada[1].headers["Content-Type"], "application/json");
    assert.deepEqual(JSON.parse(chamada[1].body), {
        username: "admin",
        password: "senha-teste",
    });
    assert.equal(resultado.token, "jwt-retornado");
    assert.equal(lerToken(storage, "access_token"), "jwt-retornado");
});

test("não armazena token quando o login falha", async () => {
    const storage = criarStorageInicial();
    await assert.rejects(
        realizarLogin({
            fetchImpl: async () => new Response(null, { status: 401 }),
            apiUrl: "http://localhost:8080",
            username: "admin",
            password: "senha-incorreta",
            storage,
            tokenKey: "access_token",
        }),
        { message: "Usuário ou senha inválidos." }
    );
    assert.equal(lerToken(storage, "access_token"), null);
});

test("não armazena resposta bem-sucedida sem token", async () => {
    const storage = criarStorageInicial();
    await assert.rejects(
        realizarLogin({
            fetchImpl: async () => new Response(JSON.stringify({ username: "admin" }), {
                status: 200,
                headers: { "Content-Type": "application/json" },
            }),
            apiUrl: "http://localhost:8080",
            username: "admin",
            password: "senha-teste",
            storage,
            tokenKey: "access_token",
        }),
        { message: "A API retornou uma resposta de autenticação inválida." }
    );
    assert.equal(lerToken(storage, "access_token"), null);
});

test("não armazena token vazio ou composto apenas por espaços", async (t) => {
    for (const token of ["", "   "]) {
        await t.test(JSON.stringify(token), async () => {
            const storage = criarStorageInicial();
            await assert.rejects(
                realizarLogin({
                    fetchImpl: async () => new Response(JSON.stringify({ token }), {
                        status: 200,
                        headers: { "Content-Type": "application/json" },
                    }),
                    apiUrl: "http://localhost:8080",
                    username: "admin",
                    password: "senha-teste",
                    storage,
                    tokenKey: "access_token",
                }),
                { message: "A API retornou uma resposta de autenticação inválida." }
            );
            assert.equal(lerToken(storage, "access_token"), null);
        });
    }
});
