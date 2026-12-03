import test from "node:test";
import assert from "node:assert/strict";
import { construirUrlImagem } from "./url-utils.mjs";

test("preserva URLs absolutas HTTP", () => {
    const url = "https://cdn.exemplo.com/imagens/camiseta.png";
    assert.equal(construirUrlImagem(url, "http://localhost:8080"), url);
});

test("preserva URLs absolutas HTTPS sem diferenciar maiúsculas", () => {
    const url = "HTTPS://cdn.exemplo.com/imagens/camiseta.png";
    assert.equal(construirUrlImagem(url, "http://localhost:8080"), url);
});

test("concatena a API com caminho iniciado por barra", () => {
    assert.equal(
        construirUrlImagem("/uploads/camiseta.png", "http://localhost:8080"),
        "http://localhost:8080/uploads/camiseta.png"
    );
});

test("normaliza caminho relativo sem barra inicial", () => {
    assert.equal(
        construirUrlImagem("uploads/camiseta.png", "http://localhost:8080"),
        "http://localhost:8080/uploads/camiseta.png"
    );
});
