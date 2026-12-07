export function adicionarItemAoCarrinho(itens, produtoId, quantidade, estoqueDisponivel) {
    if (!Number.isInteger(produtoId) || produtoId <= 0) {
        throw new Error("Selecione um produto.");
    }
    if (!Number.isInteger(quantidade) || quantidade <= 0) {
        throw new Error("Informe uma quantidade válida.");
    }
    if (!Number.isInteger(estoqueDisponivel) || estoqueDisponivel < 0) {
        throw new Error("Estoque disponível inválido.");
    }

    const existente = itens.find((item) => item.produtoId === produtoId);
    const quantidadeTotal = (existente?.quantidade ?? 0) + quantidade;

    if (quantidadeTotal > estoqueDisponivel) {
        throw new Error("Quantidade maior que o estoque disponível.");
    }

    if (existente) {
        return itens.map((item) => item.produtoId === produtoId
            ? { ...item, quantidade: quantidadeTotal }
            : item);
    }

    return [...itens, { produtoId, quantidade }];
}

export function calcularTotalCarrinho(itens, produtos) {
    const precos = new Map(produtos.map((produto) => [produto.id, produto.preco]));

    const totalEmCentavos = itens.reduce((total, item) => {
        if (!Number.isInteger(item.quantidade) || item.quantidade <= 0) {
            throw new Error("O carrinho contém uma quantidade inválida.");
        }

        const preco = precos.get(item.produtoId);
        if (preco === undefined) {
            throw new Error(`Produto ${item.produtoId} não está disponível no catálogo.`);
        }
        if (typeof preco !== "number" || !Number.isFinite(preco) || preco < 0) {
            throw new Error(`O preço do produto ${item.produtoId} é inválido.`);
        }

        const precoEmCentavos = Math.round((preco + Number.EPSILON) * 100);
        if (!Number.isSafeInteger(precoEmCentavos)) {
            throw new Error("O total do carrinho excede o limite permitido.");
        }

        const subtotalEmCentavos = precoEmCentavos * item.quantidade;
        const novoTotal = total + subtotalEmCentavos;
        if (!Number.isSafeInteger(subtotalEmCentavos) || !Number.isSafeInteger(novoTotal)) {
            throw new Error("O total do carrinho excede o limite permitido.");
        }

        return novoTotal;
    }, 0);

    return totalEmCentavos / 100;
}
