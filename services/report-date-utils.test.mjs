import test from "node:test";
import assert from "node:assert/strict";
import { obterIntervalosRelatorio } from "./report-date-utils.mjs";

test("calcula o mês atual e compara somente até o mesmo dia do mês anterior", () => {
    const intervalos = obterIntervalosRelatorio("Este mês", new Date(2026, 11, 6));
    assert.deepEqual(intervalos, {
        inicio: "2026-12-01T00:00:00",
        fim: "2026-12-31T23:59:59",
        inicioAtual: "2026-12-01T00:00:00",
        fimAtual: "2026-12-06T23:59:59",
        inicioAnterior: "2026-11-01T00:00:00",
        fimAnterior: "2026-11-06T23:59:59",
    });
});

test("limita a comparação ao último dia do mês anterior", () => {
    const intervalos = obterIntervalosRelatorio("Este mês", new Date(2026, 2, 31));
    assert.equal(intervalos.fimAnterior, "2026-02-28T23:59:59");
});

test("respeita ano bissexto na comparação mensal", () => {
    const intervalos = obterIntervalosRelatorio("Este mês", new Date(2024, 2, 31));
    assert.equal(intervalos.fimAnterior, "2024-02-29T23:59:59");
});

test("calcula corretamente o mês anterior na virada do ano", () => {
    const intervalos = obterIntervalosRelatorio("Mês anterior", new Date(2026, 0, 15));
    assert.equal(intervalos.inicio, "2025-12-01T00:00:00");
    assert.equal(intervalos.fim, "2025-12-31T23:59:59");
    assert.equal(intervalos.inicioAnterior, "2025-12-01T00:00:00");
    assert.equal(intervalos.fimAnterior, "2025-12-15T23:59:59");
});

test("usa o ano civil completo no filtro anual", () => {
    const intervalos = obterIntervalosRelatorio("Este ano", new Date(2026, 5, 10));
    assert.equal(intervalos.inicio, "2026-01-01T00:00:00");
    assert.equal(intervalos.fim, "2026-12-31T23:59:59");
});
