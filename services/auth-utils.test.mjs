import test from "node:test";
import assert from "node:assert/strict";
import {
    criarHeadersAutenticados,
    lerToken,
    removerToken,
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
