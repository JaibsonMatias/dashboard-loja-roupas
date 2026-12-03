import test from "node:test";
import assert from "node:assert/strict";
import { criarApiFetch } from "./api-core.mjs";

test("envia o Bearer token e preserva opções da requisição", async () => {
    let chamada;
    const respostaEsperada = new Response("ok", { status: 200 });
    const apiFetch = criarApiFetch({
        fetchImpl: async (...args) => {
            chamada = args;
            return respostaEsperada;
        },
        getToken: () => "jwt-teste",
    });

    const resposta = await apiFetch("/produtos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome: "Camiseta" }),
        cache: "no-store",
    });

    assert.equal(resposta, respostaEsperada);
    assert.equal(chamada[0], "/produtos");
    assert.equal(chamada[1].method, "POST");
    assert.equal(chamada[1].headers.get("Authorization"), "Bearer jwt-teste");
    assert.equal(chamada[1].headers.get("Content-Type"), "application/json");
    assert.equal(chamada[1].cache, "no-store");
    assert.equal(chamada[1].body, JSON.stringify({ nome: "Camiseta" }));
});

test("não adiciona Authorization quando o usuário não tem token", async () => {
    let chamada;
    const apiFetch = criarApiFetch({
        fetchImpl: async (...args) => {
            chamada = args;
            return new Response("ok", { status: 200 });
        },
        getToken: () => null,
    });

    await apiFetch("/clientes");
    assert.equal(chamada[1].headers.has("Authorization"), false);
});

test("executa callback de sessão expirada ao receber HTTP 401", async () => {
    const respostaEsperada = new Response(null, { status: 401 });
    let respostaRecebida;
    const apiFetch = criarApiFetch({
        fetchImpl: async () => respostaEsperada,
        getToken: () => "jwt-expirado",
        onUnauthorized: (resposta) => {
            respostaRecebida = resposta;
        },
    });

    const resposta = await apiFetch("/vendas");
    assert.equal(resposta, respostaEsperada);
    assert.equal(respostaRecebida, respostaEsperada);
});

test("não executa callback de sessão expirada em respostas bem-sucedidas", async () => {
    let callbackExecutado = false;
    const apiFetch = criarApiFetch({
        fetchImpl: async () => new Response("ok", { status: 200 }),
        getToken: () => "jwt-valido",
        onUnauthorized: () => {
            callbackExecutado = true;
        },
    });

    await apiFetch("/produtos");
    assert.equal(callbackExecutado, false);
});

test("propaga falhas de rede do fetch", async () => {
    const erro = new Error("Falha de rede");
    const apiFetch = criarApiFetch({
        fetchImpl: async () => {
            throw erro;
        },
        getToken: () => null,
    });

    await assert.rejects(apiFetch("/produtos"), erro);
});
