export interface ItemCarrinho {
    produtoId: number;
    quantidade: number;
}

export interface ProdutoCarrinho {
    id: number;
    preco: number;
}

export function adicionarItemAoCarrinho(
    itens: ItemCarrinho[],
    produtoId: number,
    quantidade: number,
    estoqueDisponivel: number
): ItemCarrinho[];

export function calcularTotalCarrinho(
    itens: ItemCarrinho[],
    produtos: ProdutoCarrinho[]
): number;
