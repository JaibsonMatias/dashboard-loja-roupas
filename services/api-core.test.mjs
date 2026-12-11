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

import { lerMensagemErro } from "./api-core.mjs";

test("extrai mensagem do contrato estruturado de erro da API", async () => {
    const resposta = new Response(JSON.stringify({
        timestamp: "2026-12-07T12:00:00Z",
        status: 409,
        error: "Conflict",
        message: "Código de barras já cadastrado.",
        path: "/produtos",
        validationErrors: {},
    }), { status: 409, headers: { "Content-Type": "application/json" } });

    assert.equal(await lerMensagemErro(resposta, "Falha"), "Código de barras já cadastrado.");
});

test("extrai a mensagem estruturada de limite de requisições HTTP 429", async () => {
    const resposta = new Response(JSON.stringify({
        timestamp: "2026-12-07T12:00:00Z",
        status: 429,
        error: "Too Many Requests",
        message: "Muitas requisições. Tente novamente mais tarde.",
        path: "/vendas",
        validationErrors: {},
    }), {
        status: 429,
        headers: { "Content-Type": "application/json", "Retry-After": "60" },
    });

    assert.equal(resposta.status, 429);
    assert.equal(resposta.headers.get("Retry-After"), "60");
    assert.equal(
        await lerMensagemErro(resposta, "Falha"),
        "Muitas requisições. Tente novamente mais tarde."
    );
});

test("combina erros de validação quando não há mensagem principal", async () => {
    const resposta = new Response(JSON.stringify({
        validationErrors: { nome: "não pode ficar vazio", preco: "deve ser positivo" },
    }), { status: 400, headers: { "Content-Type": "application/json" } });

    assert.equal(
        await lerMensagemErro(resposta, "Falha"),
        "nome: não pode ficar vazio preco: deve ser positivo"
    );
});

test("usa texto simples legado e preserva fallback para HTML ou corpo desconhecido", async () => {
    const legado = new Response("Produto não encontrado.", {
        status: 404,
        headers: { "Content-Type": "text/plain" },
    });
    const html = new Response("<html>erro</html>", {
        status: 500,
        headers: { "Content-Type": "text/html" },
    });

    assert.equal(await lerMensagemErro(legado, "Falha"), "Produto não encontrado.");
    assert.equal(await lerMensagemErro(html, "Falha segura"), "Falha segura");
});

test("não encerra a sessão quando a API responde HTTP 403", async () => {
    let callbackExecutado = false;
    const respostaEsperada = new Response(JSON.stringify({
        status: 403,
        error: "Forbidden",
        message: "Você não tem permissão para consultar este recurso.",
    }), {
        status: 403,
        headers: { "Content-Type": "application/json" },
    });
    const apiFetch = criarApiFetch({
        fetchImpl: async () => respostaEsperada,
        getToken: () => "jwt-valido",
        onUnauthorized: () => {
            callbackExecutado = true;
        },
    });

    const resposta = await apiFetch("/auditoria");

    assert.equal(resposta, respostaEsperada);
    assert.equal(resposta.status, 403);
    assert.equal(callbackExecutado, false);
});


test("aborta requisições que ultrapassam o tempo máximo configurado", async () => {
    const apiFetch = criarApiFetch({
        fetchImpl: (_input, init) => new Promise((_, reject) => {
            init.signal.addEventListener("abort", () => reject(init.signal.reason), { once: true });
        }),
        getToken: () => null,
        timeoutMs: 5,
    });

    await assert.rejects(
        apiFetch("/relatorios"),
        (erro) => erro?.name === "TimeoutError"
    );
});

test("preserva o cancelamento solicitado pelo chamador", async () => {
    const controller = new AbortController();
    const apiFetch = criarApiFetch({
        fetchImpl: (_input, init) => new Promise((_, reject) => {
            init.signal.addEventListener("abort", () => reject(init.signal.reason), { once: true });
        }),
        getToken: () => null,
        timeoutMs: 1000,
    });

    const requisicao = apiFetch("/produtos", { signal: controller.signal });
    controller.abort(new DOMException("Cancelado pelo usuário", "AbortError"));

    await assert.rejects(
        requisicao,
        (erro) => erro?.name === "AbortError"
    );
});
