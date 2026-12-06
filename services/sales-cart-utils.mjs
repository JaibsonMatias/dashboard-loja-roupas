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
    return itens.reduce((total, item) => {
        const preco = precos.get(item.produtoId);
        if (preco === undefined) {
            throw new Error(`Produto ${item.produtoId} não está disponível no catálogo.`);
        }
        return total + preco * item.quantidade;
    }, 0);
}
