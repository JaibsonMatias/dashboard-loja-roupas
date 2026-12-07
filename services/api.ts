import { construirUrlImagem as construirUrlImagemBase } from "./url-utils.mjs";
import {
    lerToken,
    removerToken,
    realizarLogin,
} from "./auth-utils.mjs";
import { criarApiFetch, lerMensagemErro } from "./api-core.mjs";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
const TOKEN_KEY = "loja_roupas_access_token";

export interface LoginResponse {
    token: string;
    tokenType: string;
    expiresInSeconds: number;
    username: string;
}

export function getAuthToken(): string | null {
    if (typeof window === "undefined") return null;
    return lerToken(window.localStorage, TOKEN_KEY);
}

export function logout(): void {
    if (typeof window !== "undefined") {
        removerToken(window.localStorage, TOKEN_KEY);
    }
}

export async function login(
    username: string,
    password: string
): Promise<LoginResponse> {
    return realizarLogin<LoginResponse>({
        fetchImpl: fetch,
        apiUrl: API_URL,
        username,
        password,
        storage: window.localStorage,
        tokenKey: TOKEN_KEY,
    });
}

const apiFetch = criarApiFetch({
    fetchImpl: (input, init) => fetch(input, init),
    getToken: getAuthToken,
    onUnauthorized: () => {
        if (
            typeof window !== "undefined" &&
            window.location.pathname !== "/login"
        ) {
            logout();
            // A chamada ocorre fora de um componente React, após uma resposta 401.
            // eslint-disable-next-line @next/next/no-location-assign-relative-destination
            window.location.assign("/login");
        }
    },
});

export function construirUrlImagem(caminho: string): string {
    return construirUrlImagemBase(caminho, API_URL);
}

export interface Categoria {
    id: number;
    nome: string;
    descricao?: string;
    ativo: boolean;
}

export interface Marca {
    id: number;
    nome: string;
    descricao?: string;
    ativo: boolean;
}

export interface Produto {
    id: number;
    nome: string;
    descricao: string | null;
    imagemUrl?: string | null;
    preco: number;
    precoCusto: number | null;
    quantidadeEstoque: number;
    estoqueMinimo: number;
    codigoBarras: string | null;
    categoria: string | null;
    categoriaRelacionada: Categoria | null;
    marca: Marca | null;
    fornecedor?: Fornecedor | null;
    ativo: boolean;

}
export interface Cliente {
    id: number;
    nome: string;
    telefone: string;
    email: string;
    cpf: string;
    endereco: string;
}
export interface Fornecedor {
    id: number;
    nome: string;
    cnpj?: string;
    telefone?: string;
    email?: string;
    endereco?: string;
    cidade?: string;
    estado?: string;
    ativo: boolean;
}

export interface ItemVendaRequest {
    produtoId: number;
    quantidade: number;
}

export interface VendaRequest {
    clienteId: number;
    itens: ItemVendaRequest[];
}

export interface ItemVenda {
    id: number;
    produtoId: number;
    nomeProduto: string;
    precoUnitario: number;
    quantidade: number;
    subtotal: number;
}

export interface Venda {
    id: number;
    cliente: {
        id: number;
        nome: string;
    };
    itens: ItemVenda[];
    dataVenda: string;
    total: number;
    status: string;
}

export interface ProdutoMaisVendido {
    posicao: number;
    produtoId: number;
    nomeProduto: string;
    quantidadeVendida: number;
    valorTotalVendido: number;
    percentualParticipacao: number;
}

export interface CategoriaMaisVendida {
    posicao: number;
    categoria: string;
    quantidadeVendida: number;
    valorTotalVendido: number;
    percentualParticipacao: number;
}

export interface RelatorioGerencial {
    totalVendido: number;
    quantidadeVendas: number;
    ticketMedio: number;
    produtosMaisVendidos: ProdutoMaisVendido[];
    categoriasComMaiorFaturamento: CategoriaMaisVendida[];
}
export interface FaturamentoDiario {
    data: string;
    faturamento: number;
}

export async function buscarRelatorioGerencial(
    dataInicio: string,
    dataFim: string
): Promise<RelatorioGerencial> {
    const parametros = new URLSearchParams({
        dataInicio,
        dataFim,
    });

    const resposta = await apiFetch(
        `${API_URL}/vendas/relatorio/gerencial?${parametros.toString()}`,
        {
            cache: "no-store",
        }
    );

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao consultar relatório: ${resposta.status}`));
    }

    return resposta.json();
}
export async function buscarFaturamentoDiario(
    dataInicio: string,
    dataFim: string
): Promise<FaturamentoDiario[]> {
    const parametros = new URLSearchParams({
        dataInicio,
        dataFim,
    });

    const resposta = await apiFetch(
        `${API_URL}/vendas/relatorio/faturamento-diario?${parametros.toString()}`,
        {
            cache: "no-store",
        }
    );

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao consultar faturamento diário: ${resposta.status}`));
    }

    return resposta.json();
}
export async function listarClientes(): Promise<Cliente[]> {
    const resposta = await apiFetch(`${API_URL}/clientes`, {
        cache: "no-store",
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao listar clientes: ${resposta.status}`));
    }

    return resposta.json();
}
export async function cadastrarVenda(
    venda: VendaRequest
): Promise<Venda> {
    const resposta = await apiFetch(`${API_URL}/vendas`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(venda),
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao cadastrar venda: ${resposta.status}`));
    }

    return resposta.json();
}

export async function listarProdutos(): Promise<Produto[]> {
    const resposta = await apiFetch(`${API_URL}/produtos`, {
        cache: "no-store",
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao listar produtos: ${resposta.status}`));
    }

    return resposta.json();
}

export async function buscarProduto(id: number): Promise<Produto> {
    const resposta = await apiFetch(`${API_URL}/produtos/${id}`, {
        cache: "no-store",
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao buscar produto: ${resposta.status}`));
    }

    return resposta.json();
}

export async function cadastrarProduto(
    produto: Omit<Produto, "id">
): Promise<Produto> {
    const resposta = await apiFetch(`${API_URL}/produtos`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(produto),
    });

    if (resposta.status === 409) {
        throw new Error(await lerMensagemErro(resposta, "Já existe um produto cadastrado com esse código de barras."));
    }

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao cadastrar produto: ${resposta.status}`));
    }

    return resposta.json();
}
export async function listarVendasPaginadas(
    pagina = 0,
    tamanho = 10
): Promise<Pagina<Venda>> {
    const parametros = new URLSearchParams({
        pagina: String(pagina),
        tamanho: String(tamanho),
    });
    const resposta = await apiFetch(
        `${API_URL}/vendas/pagina?${parametros.toString()}`,
        { cache: "no-store" }
    );

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao consultar histórico de vendas: ${resposta.status}`));
    }

    return resposta.json();
}

export async function listarVendas(): Promise<Venda[]> {
    const resposta = await apiFetch(`${API_URL}/vendas`, {
        cache: "no-store",
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao listar vendas: ${resposta.status}`));
    }

    return resposta.json();
}
export async function buscarVenda(id: number): Promise<Venda> {
    const resposta = await apiFetch(`${API_URL}/vendas/${id}`, {
        cache: "no-store",
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao buscar venda: ${resposta.status}`));
    }

    return resposta.json();
}

export async function buscarItensVenda(id: number): Promise<ItemVenda[]> {
    const resposta = await apiFetch(`${API_URL}/vendas/${id}/itens`, {
        cache: "no-store",
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao buscar os itens da venda: ${resposta.status}`));
    }

    return resposta.json();
}


export async function enviarImagemProduto(
    id: number,
    arquivo: File
): Promise<Produto> {
    const formulario = new FormData();

    formulario.append("arquivo", arquivo);

    const resposta = await apiFetch(`${API_URL}/produtos/${id}/imagem`, {
        method: "POST",
        body: formulario,
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao enviar imagem: ${resposta.status}`));
    }

    return resposta.json();
}
export async function removerImagemProduto(id: number): Promise<Produto> {
    const resposta = await apiFetch(`${API_URL}/produtos/${id}/imagem`, {
        method: "DELETE",
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao remover imagem: ${resposta.status}`));
    }

    return resposta.json();
}


export async function atualizarProduto(
    id: number,
    produto: Omit<Produto, "id">
): Promise<Produto> {
    const resposta = await apiFetch(`${API_URL}/produtos/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(produto),
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao atualizar produto: ${resposta.status}`));
    }

    return resposta.json();
}

export async function excluirProduto(id: number): Promise<void> {
    const resposta = await apiFetch(`${API_URL}/produtos/${id}`, {
        method: "DELETE",
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao excluir produto: ${resposta.status}`));
    }
}
export async function inativarProduto(id: number): Promise<Produto> {
    const resposta = await apiFetch(`${API_URL}/produtos/${id}/inativar`, {
        method: "PATCH",
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, "Não foi possível inativar o produto."));
    }

    return resposta.json();
}

export async function reativarProduto(id: number): Promise<Produto> {
    const resposta = await apiFetch(`${API_URL}/produtos/${id}/reativar`, {
        method: "PATCH",
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, "Não foi possível reativar o produto."));
    }

    return resposta.json();
}

export async function listarCategorias(): Promise<Categoria[]> {
    const resposta = await apiFetch(`${API_URL}/categorias`, {
        cache: "no-store",
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao listar categorias: ${resposta.status}`));
    }

    return resposta.json();
}
export async function cadastrarCategoria(
    categoria: Omit<Categoria, "id">
): Promise<Categoria> {
    const resposta = await apiFetch(`${API_URL}/categorias`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(categoria),
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao cadastrar categoria: ${resposta.status}`));
    }

    return resposta.json();
}

export async function listarMarcas(): Promise<Marca[]> {
    const resposta = await apiFetch(`${API_URL}/marcas`, {
        cache: "no-store",
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao listar marcas: ${resposta.status}`));
    }

    return resposta.json();
}
export async function cadastrarMarca(
    marca: Omit<Marca, "id">
): Promise<Marca> {
    const resposta = await apiFetch(`${API_URL}/marcas`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(marca),
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao cadastrar marca: ${resposta.status}`));
    }

    return resposta.json();
}

export interface RelatorioMovimentacaoEstoque {
    totalEntradas: number;
    totalSaidas: number;
    totalVendas: number;
    totalCancelamentos: number;
    totalMovimentacoes: number;
    saldoLiquidoEstoque: number;
}

export interface MovimentacaoEstoqueDiaria {
    data: string;
    totalEntradas: number;
    totalSaidas: number;
    totalVendas: number;
    totalCancelamentos: number;
    saldoLiquido: number;
}

export interface MovimentacaoEstoqueMensal {
    mes: string;
    totalEntradas: number;
    totalSaidas: number;
    totalVendas: number;
    totalCancelamentos: number;
    saldoLiquido: number;
}

export async function buscarRelatorioMovimentacaoEstoque(
    dataInicio: string,
    dataFim: string
): Promise<RelatorioMovimentacaoEstoque> {
    const parametros = new URLSearchParams({
        dataInicio,
        dataFim,
    });

    const resposta = await apiFetch(
        `${API_URL}/movimentacoes-estoque/relatorio?${parametros.toString()}`,
        { cache: "no-store" }
    );

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao consultar relatório de estoque: ${resposta.status}`));
    }

    return resposta.json();
}

export async function buscarMovimentacoesDiarias(
    dataInicio: string,
    dataFim: string
): Promise<MovimentacaoEstoqueDiaria[]> {
    const parametros = new URLSearchParams({
        dataInicio,
        dataFim,
    });

    const resposta = await apiFetch(
        `${API_URL}/movimentacoes-estoque/relatorio/diario?${parametros.toString()}`,
        { cache: "no-store" }
    );

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao consultar movimentações diárias: ${resposta.status}`));
    }

    return resposta.json();
}

export async function buscarMovimentacoesMensais(
    dataInicio: string,
    dataFim: string
): Promise<MovimentacaoEstoqueMensal[]> {
    const parametros = new URLSearchParams({
        dataInicio,
        dataFim,
    });

    const resposta = await apiFetch(
        `${API_URL}/movimentacoes-estoque/relatorio/mensal?${parametros.toString()}`,
        { cache: "no-store" }
    );

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao consultar movimentações mensais: ${resposta.status}`));
    }

    return resposta.json();
}
export interface MovimentacaoEstoqueRecente {
    id: number;
    dataMovimentacao: string;
    estoqueAnterior: number;
    estoquePosterior: number;
    quantidade: number;
    motivo: string;
    responsavel: string;
    tipo: string;
    produto: {
        id: number;
        nome: string;
    };
}

export interface PaginaMovimentacoesEstoque {
    content: MovimentacaoEstoqueRecente[];
    totalElements: number;
    totalPages: number;
    size: number;
    number: number;
    first: boolean;
    last: boolean;
    empty: boolean;
}

export interface ProdutoEstoqueBaixo {
    id: number;
    nome: string;
    quantidadeEstoque: number;
    estoqueMinimo: number;
}

export interface RelatorioEstoque {
    totalProdutos: number;
    produtosEstoqueBaixo: number;
    produtosSemPrecoCusto: number;
    valorTotalEstoque: number;
}

export async function buscarProdutosEstoqueBaixo(): Promise<ProdutoEstoqueBaixo[]> {
    const resposta = await apiFetch(
        `${API_URL}/produtos/estoque-baixo`,
        { cache: "no-store" }
    );

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao consultar produtos com estoque baixo: ${resposta.status}`));
    }

    return resposta.json();
}

export async function buscarRelatorioEstoque(): Promise<RelatorioEstoque> {
    const resposta = await apiFetch(
        `${API_URL}/produtos/relatorio-estoque`,
        { cache: "no-store" }
    );

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao consultar relatório de estoque: ${resposta.status}`));
    }

    return resposta.json();
}
export async function buscarMovimentacoesRecentes(
    pagina: number = 0,
    tamanho: number = 10
): Promise<PaginaMovimentacoesEstoque> {
    const resposta = await apiFetch(
        `${API_URL}/movimentacoes-estoque/paginado?page=${pagina}&size=${tamanho}`,
        { cache: "no-store" }
    );

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao consultar movimentações recentes: ${resposta.status}`));
    }

    return resposta.json();
}

export async function listarFornecedores(): Promise<Fornecedor[]> {
    const resposta = await apiFetch(`${API_URL}/fornecedores`, {
        cache: "no-store",
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao listar fornecedores: ${resposta.status}`));
    }

    return resposta.json();
}

export async function listarFornecedoresAtivos(): Promise<Fornecedor[]> {
    const resposta = await apiFetch(`${API_URL}/fornecedores/ativos`, {
        cache: "no-store",
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao listar fornecedores ativos: ${resposta.status}`));
    }

    return resposta.json();
}

export async function buscarFornecedorPorId(id: number): Promise<Fornecedor> {
    const resposta = await apiFetch(`${API_URL}/fornecedores/${id}`, {
        cache: "no-store",
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao buscar fornecedor: ${resposta.status}`));
    }

    return resposta.json();
}

export async function buscarFornecedoresPorNome(nome: string): Promise<Fornecedor[]> {
    const resposta = await apiFetch(
        `${API_URL}/fornecedores/buscar?nome=${encodeURIComponent(nome)}`,
        { cache: "no-store" }
    );

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao buscar fornecedores: ${resposta.status}`));
    }

    return resposta.json();
}

export async function cadastrarFornecedor(fornecedor: Omit<Fornecedor, "id" | "ativo">): Promise<Fornecedor> {
    const resposta = await apiFetch(`${API_URL}/fornecedores`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(fornecedor),
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao cadastrar fornecedor: ${resposta.status}`));
    }

    return resposta.json();
}

export async function atualizarFornecedor(
    id: number,
    fornecedor: Omit<Fornecedor, "id" | "ativo">
): Promise<Fornecedor> {
    const resposta = await apiFetch(`${API_URL}/fornecedores/${id}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(fornecedor),
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao atualizar fornecedor: ${resposta.status}`));
    }

    return resposta.json();
}

export async function inativarFornecedor(id: number): Promise<Fornecedor> {
    const resposta = await apiFetch(`${API_URL}/fornecedores/${id}/inativar`, {
        method: "PATCH",
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao inativar fornecedor: ${resposta.status}`));
    }

    return resposta.json();
}

export async function reativarFornecedor(id: number): Promise<Fornecedor> {
    const resposta = await apiFetch(`${API_URL}/fornecedores/${id}/reativar`, {
        method: "PATCH",
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao reativar fornecedor: ${resposta.status}`));
    }

    return resposta.json();
}

export async function excluirFornecedor(id: number): Promise<void> {
    const resposta = await apiFetch(`${API_URL}/fornecedores/${id}`, {
        method: "DELETE",
    });

    if (!resposta.ok) {
        throw new Error(await lerMensagemErro(resposta, `Erro ao excluir fornecedor: ${resposta.status}`));
    }
}





export interface AuditoriaOperacao {
    id: number;
    usuario: string;
    metodo: string;
    recurso: string;
    statusHttp: number;
    dataHora: string;
}

export interface Pagina<T> {
    content: T[];
    number: number;
    size: number;
    totalElements: number;
    totalPages: number;
    first: boolean;
    last: boolean;
}

export async function listarAuditoria(
    pagina = 0,
    tamanho = 20
): Promise<Pagina<AuditoriaOperacao>> {
    const parametros = new URLSearchParams({
        page: String(pagina),
        size: String(tamanho),
    });
    const resposta = await apiFetch(
        `${API_URL}/auditoria?${parametros.toString()}`,
        { cache: "no-store" }
    );

    if (!resposta.ok) {
        throw new Error(resposta.status === 403 ? "Você não tem permissão para consultar a auditoria." : await lerMensagemErro(resposta, `Erro ao consultar auditoria: ${resposta.status}`));
    }

    return resposta.json();
}
