import test from "node:test";
import assert from "node:assert/strict";
import {
    adicionarItemAoCarrinho,
    calcularTotalCarrinho,
} from "./sales-cart-utils.mjs";

test("adiciona um novo produto ao carrinho sem alterar a lista original", () => {
    const original = [];
    const resultado = adicionarItemAoCarrinho(original, 7, 2, 10);
    assert.deepEqual(resultado, [{ produtoId: 7, quantidade: 2 }]);
    assert.deepEqual(original, []);
});

test("consolida linhas do mesmo produto", () => {
    const resultado = adicionarItemAoCarrinho(
        [{ produtoId: 7, quantidade: 2 }, { produtoId: 8, quantidade: 1 }],
        7,
        3,
        8
    );
    assert.deepEqual(resultado, [
        { produtoId: 7, quantidade: 5 },
        { produtoId: 8, quantidade: 1 },
    ]);
});

test("impede quantidade total acima do estoque", () => {
    assert.throws(
        () => adicionarItemAoCarrinho([{ produtoId: 7, quantidade: 4 }], 7, 2, 5),
        { message: "Quantidade maior que o estoque disponível." }
    );
});

test("rejeita quantidade fracionária ou não positiva", () => {
    for (const quantidade of [0, -1, 1.5]) {
        assert.throws(
            () => adicionarItemAoCarrinho([], 7, quantidade, 10),
            { message: "Informe uma quantidade válida." }
        );
    }
});

test("calcula total com vários produtos e quantidades", () => {
    const total = calcularTotalCarrinho(
        [{ produtoId: 7, quantidade: 2 }, { produtoId: 8, quantidade: 3 }],
        [{ id: 7, preco: 49.9 }, { id: 8, preco: 12.5 }]
    );
    assert.equal(total, 137.3);
});

test("soma valores em centavos sem acumular imprecisão de ponto flutuante", () => {
    const total = calcularTotalCarrinho(
        [{ produtoId: 1, quantidade: 1 }, { produtoId: 2, quantidade: 1 }],
        [{ id: 1, preco: 0.1 }, { id: 2, preco: 0.2 }]
    );
    assert.equal(total, 0.3);
});

test("multiplica quantidades usando centavos inteiros", () => {
    const total = calcularTotalCarrinho(
        [{ produtoId: 1, quantidade: 3 }],
        [{ id: 1, preco: 0.1 }]
    );
    assert.equal(total, 0.3);
});

test("normaliza o arredondamento para duas casas decimais", () => {
    const total = calcularTotalCarrinho(
        [{ produtoId: 1, quantidade: 1 }],
        [{ id: 1, preco: 1.005 }]
    );
    assert.equal(total, 1.01);
});

test("falha explicitamente quando o carrinho contém produto fora do catálogo", () => {
    assert.throws(
        () => calcularTotalCarrinho([{ produtoId: 99, quantidade: 1 }], []),
        { message: "Produto 99 não está disponível no catálogo." }
    );
});

test("rejeita quantidades inválidas antes de calcular o total", () => {
    for (const quantidade of [0, -1, 1.5, NaN, Infinity]) {
        assert.throws(
            () => calcularTotalCarrinho(
                [{ produtoId: 7, quantidade }],
                [{ id: 7, preco: 10 }]
            ),
            { message: "O carrinho contém uma quantidade inválida." }
        );
    }
});

test("rejeita preços negativos, não numéricos ou não finitos", () => {
    for (const preco of [-0.01, NaN, Infinity, "10"]) {
        assert.throws(
            () => calcularTotalCarrinho(
                [{ produtoId: 7, quantidade: 1 }],
                [{ id: 7, preco }]
            ),
            { message: "O preço do produto 7 é inválido." }
        );
    }
});

test("impede que o total ultrapasse o limite de inteiros seguros", () => {
    assert.throws(
        () => calcularTotalCarrinho(
            [{ produtoId: 7, quantidade: 2 }],
            [{ id: 7, preco: Number.MAX_VALUE }]
        ),
        { message: "O total do carrinho excede o limite permitido." }
    );
});
