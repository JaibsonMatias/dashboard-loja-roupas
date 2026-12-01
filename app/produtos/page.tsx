"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {useEffect, useState} from "react";
import {
    listarProdutos,
    excluirProduto,
    inativarProduto,
    reativarProduto,
    Produto
} from "@/services/api";
function MiniaturaProduto({ produto }: { produto: Produto }) {
    const [erroImagem, setErroImagem] = useState(false);

    return (
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
            {produto.imagemUrl && !erroImagem ? (
                <Image
                    src={`http://localhost:8080${produto.imagemUrl}`}
                    alt={produto.nome}
                    width={64}
                    height={64}
                    unoptimized
                    onError={() => setErroImagem(true)}
                    className="h-full w-full object-cover"
                />
            ) : (
                <span className="text-2xl text-gray-400">
                    📷
                </span>
            )}
        </div>
    );
}

export default function ProdutosPage() {
    const router = useRouter();

    const [produtos, setProdutos] = useState<Produto[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [excluindo, setExcluindo] = useState<number | null>(null);
    const [pesquisa, setPesquisa] = useState("");
    const [categoriaFiltro, setCategoriaFiltro] = useState("Todas");
    const [statusFiltro, setStatusFiltro] = useState("Todos");
    const [marcaFiltro, setMarcaFiltro] = useState("Todas");
    const [ordenacao, setOrdenacao] = useState("nome-asc");
    const [paginaAtual, setPaginaAtual] = useState(1);
    const [itensPorPagina, setItensPorPagina] = useState(10);
    const [alterandoStatus, setAlterandoStatus] = useState<number | null>(null);
    const categorias = Array.from(
        new Set(
            produtos
                .map((produto) =>
                    produto.categoriaRelacionada?.nome || produto.categoria
                )
                .filter((categoria): categoria is string => Boolean(categoria))
        )
    ).sort();
    const marcas = Array.from(
        new Set(
            produtos
                .map((produto) => produto.marca?.nome)
                .filter((marca): marca is string => Boolean(marca))
        )
    ).sort();

    const produtosFiltrados = produtos.filter((produto) => {
        const termo = pesquisa.toLowerCase().trim();

        const correspondePesquisa =
            produto.nome.toLowerCase().includes(termo) ||
            (produto.codigoBarras || "").toLowerCase().includes(termo);

        const categoriaProduto =
            produto.categoriaRelacionada?.nome || produto.categoria || "";

        const correspondeCategoria =
            categoriaFiltro === "Todas" ||
            categoriaProduto === categoriaFiltro;
        const marcaProduto = produto.marca?.nome || "";

        const correspondeMarca =
            marcaFiltro === "Todas" ||
            marcaProduto === marcaFiltro;

        const correspondeStatus =
            statusFiltro === "Todos" ||
            (statusFiltro === "Ativos" && produto.ativo) ||
            (statusFiltro === "Inativos" && !produto.ativo);

        return (
            correspondePesquisa &&
            correspondeCategoria &&
            correspondeMarca &&
            correspondeStatus
        );

    });
    const produtosOrdenados = [...produtosFiltrados].sort((a, b) => {
        switch (ordenacao) {
            case "nome-asc":
                return a.nome.localeCompare(b.nome);

            case "nome-desc":
                return b.nome.localeCompare(a.nome);

            case "preco-asc":
                return a.preco - b.preco;

            case "preco-desc":
                return b.preco - a.preco;

            case "estoque-asc":
                return a.quantidadeEstoque - b.quantidadeEstoque;

            case "estoque-desc":
                return b.quantidadeEstoque - a.quantidadeEstoque;

            default:
                return 0;
        }
    });
    const totalPaginas = Math.ceil(
        produtosOrdenados.length / itensPorPagina
    );

    const indiceInicial = (paginaAtual - 1) * itensPorPagina;

    const indiceFinal = indiceInicial + itensPorPagina;

    const produtosPaginados = produtosOrdenados.slice(
        indiceInicial,
        indiceFinal
    );

    async function carregarProdutos() {
        try {
            setCarregando(true);
            setErro("");

            const dados = await listarProdutos();
            setProdutos(dados);
        } catch (error) {
            console.error(error);
            setErro("Não foi possível carregar os produtos. Verifique se o backend está ligado.");
        } finally {
            setCarregando(false);
        }
    }

    async function handleExcluirProduto(produto: Produto) {
        const confirmar = window.confirm(
            `Tem certeza que deseja excluir o produto "${produto.nome}"?`
        );

        if (!confirmar) {
            return;
        }

        try {
            setExcluindo(produto.id);
            setErro("");

            await excluirProduto(produto.id);

            setProdutos((atuais) =>
                atuais.filter((item) => item.id !== produto.id)
            );

            alert("Produto excluído com sucesso!");

        } catch (error) {
            console.error(error);

            alert(
                error instanceof Error
                    ? error.message
                    : "Não foi possível excluir o produto."
            );
        } finally {
            setExcluindo(null);
        }
    }

    async function handleAlterarStatus(produto: Produto) {
        const vaiInativar = produto.ativo;

        const confirmar = window.confirm(
            vaiInativar
                ? `Deseja realmente inativar o produto "${produto.nome}"?`
                : `Deseja reativar o produto "${produto.nome}"?`
        );

        if (!confirmar) return;

        try {
            setAlterandoStatus(produto.id);
            setErro("");

            const produtoAtualizado = vaiInativar
                ? await inativarProduto(produto.id)
                : await reativarProduto(produto.id);

            setProdutos((atuais) =>
                atuais.map((item) =>
                    item.id === produto.id ? produtoAtualizado : item
                )
            );

            alert(
                vaiInativar
                    ? "Produto inativado com sucesso!"
                    : "Produto reativado com sucesso!"
            );
        } catch (error) {
            console.error(error);

            alert(
                error instanceof Error
                    ? error.message
                    : "Não foi possível alterar o status do produto."
            );
        } finally {
            setAlterandoStatus(null);
        }
    }

    useEffect(() => {
        let ativo = true;

        async function carregar() {
            try {
                const dados = await listarProdutos();

                if (ativo) {
                    setProdutos(dados);
                    setErro("");
                }
            } catch (error) {
                console.error(error);

                if (ativo) {
                    setErro("Não foi possível carregar os produtos. Verifique se o backend está ligado.");
                }
            } finally {
                if (ativo) {
                    setCarregando(false);
                }
            }
        }

        void carregar();

        return () => {
            ativo = false;
        };
    }, []);

    return (
        <main className="min-h-screen bg-gray-100 p-8">
            <div className="mx-auto max-w-7xl">

                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">
                            Produtos
                        </h1>
                        <p className="mt-2 text-gray-500">
                            Consulte os produtos cadastrados na loja.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <button
                            onClick={() => router.push("/produtos/novo")}
                            className="rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"
                        >
                            + Novo Produto
                        </button>

                        <button
                            onClick={carregarProdutos}
                            className="rounded-lg bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
                        >
                            Atualizar lista
                        </button>
                    </div>
                </div>


                <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="rounded-xl bg-white p-5 shadow-sm">
                        <p className="text-sm text-gray-500">Total de produtos</p>
                        <p className="mt-2 text-3xl font-bold text-gray-800">
                            {produtos.length}
                        </p>
                    </div>

                    <div className="rounded-xl bg-white p-5 shadow-sm">
                        <p className="text-sm text-gray-500">Produtos ativos</p>
                        <p className="mt-2 text-3xl font-bold text-green-700">
                            {produtos.filter((p) => p.ativo).length}
                        </p>
                    </div>

                    <div className="rounded-xl bg-white p-5 shadow-sm">
                        <p className="text-sm text-gray-500">Produtos inativos</p>
                        <p className="mt-2 text-3xl font-bold text-red-600">
                            {produtos.filter((p) => !p.ativo).length}
                        </p>
                    </div>
                </div>
                <div className="mb-6 grid grid-cols-1 gap-4 rounded-xl bg-white p-5 shadow-sm md:grid-cols-4">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-600">
                            Pesquisar produto
                        </label>
                        <input
                            type="text"
                            value={pesquisa}
                            onChange={(e) => {
                                setPesquisa(e.target.value);
                                setPaginaAtual(1);
                            }}
                            placeholder="Nome ou código de barras..."
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 outline-nonefocus:ring-2 focus:ring-green-600"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-600">
                            Categoria
                        </label>
                        <select
                            value={categoriaFiltro}
                            onChange={(e) => {
                                setCategoriaFiltro(e.target.value);
                                setPaginaAtual(1);
                            }}
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 outline-nonefocus:ring-2 focus:ring-green-600"
                        >
                            <option value="Todas">Todas as categorias</option>
                            {categorias.map((categoria) => (
                                <option key={categoria} value={categoria}>
                                    {categoria}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Marca
                        </label>

                        <select
                            value={marcaFiltro}
                            onChange={(e) => {
                                setMarcaFiltro(e.target.value);
                                setPaginaAtual(1);
                            }}
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 outline-none focus:ring-2 focus:ring-green-600"
                        >
                            <option value="Todas">Todas as marcas</option>

                            {marcas.map((marca) => (
                                <option key={marca} value={marca}>
                                    {marca}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-600">
                            Status
                        </label>
                        <select
                            value={statusFiltro}
                            onChange={(e) => {
                                setStatusFiltro(e.target.value);
                                setPaginaAtual(1);
                            }}
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 outline-none focus:ring-2 focus:ring-green-600"
                        >
                            <option value="Todos">Todos os status</option>
                            <option value="Ativos">Ativos</option>
                            <option value="Inativos">Inativos</option>
                        </select>
                    </div>
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-600">
                            Ordenar por
                        </label>

                        <select
                            value={ordenacao}
                            onChange={(e) => {
                                setOrdenacao(e.target.value);
                                setPaginaAtual(1);
                            }}
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 outline-none focus:ring-2 focus:ring-green-600"
                        >
                            <option value="nome-asc">Nome (A–Z)</option>
                            <option value="nome-desc">Nome (Z–A)</option>
                            <option value="preco-asc">Menor preço</option>
                            <option value="preco-desc">Maior preço</option>
                            <option value="estoque-asc">Menor estoque</option>
                            <option value="estoque-desc">Maior estoque</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-hidden rounded-xl bg-white shadow-sm">
                    {carregando ? (
                        <p className="p-8 text-center text-gray-500">
                            Carregando produtos...
                        </p>
                    ) : erro ? (
                        <div className="p-8 text-center">
                            <p className="mb-4 text-red-600">{erro}</p>
                            <button
                                onClick={carregarProdutos}
                                className="rounded-lg bg-green-700 px-4 py-2 text-white"
                            >
                                Tentar novamente
                            </button>
                        </div>
                    ) : produtos.length === 0 ? (
                        <p className="p-8 text-center text-gray-500">
                            Nenhum produto cadastrado.
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="p-4">Produto</th>
                                    <th className="p-4">Categoria</th>
                                    <th className="p-4">Marca</th>
                                    <th className="p-4">Preço</th>
                                    <th className="p-4">Estoque</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4 text-left">Ações</th>
                                </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                {produtosOrdenados.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="p-8 text-center text-gray-500">
                                            Nenhum produto encontrado com os filtros selecionados.
                                        </td>
                                    </tr>

                                ) : (
                                    produtosPaginados.map((produto) => (
                                        <tr key={produto.id} className="hover:bg-gray-50">
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <MiniaturaProduto produto={produto} />

                                                    <div>
                                                        <p className="font-semibold text-gray-800">
                                                            {produto.nome}
                                                        </p>
                                                        <p className="text-xs text-gray-400">
                                                            {produto.codigoBarras || "Sem código"}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="p-4 text-gray-600">
                                                {produto.categoriaRelacionada?.nome ||
                                                    produto.categoria ||
                                                    "Não informada"}
                                            </td>

                                            <td className="p-4 text-gray-600">
                                                {produto.marca?.nome || "Não informada"}
                                            </td>

                                            <td className="p-4 font-medium text-gray-800">
                                                {produto.preco.toLocaleString("pt-BR", {
                                                    style: "currency",
                                                    currency: "BRL",
                                                })}
                                            </td>

                                            <td className="p-4 text-gray-600">
                                                {produto.quantidadeEstoque}
                                            </td>

                                            <td className="p-4">
                                              <span
                                                 className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                  produto.ativo 
                                                    ? "bg-green-100 text-green-700"
                                                    : "bg-red-100 text-red-700"
                                                  }`}>
                                                  {produto.ativo ? "Ativo" : "Inativo"}
                                              </span>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => router.push(`/vendas?produtoId=${produto.id}`)}
                                                        disabled={!produto.ativo || produto.quantidadeEstoque <= 0}
                                                        className="rounded-lg bg-green-100 px-4 py-2 text-sm font-semibold text-green-700 hover:bg-green-200 disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        Vender
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => router.push(`/produtos/detalhes/${produto.id}`)}
                                                        className="rounded-lg bg-purple-100 px-4 py-2 text-sm font-semibold text-purple-700 hover:bg-purple-200"
                                                    >
                                                        Detalhes
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => router.push(`/produtos/editar/${produto.id}`)}
                                                        className="rounded-lg bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-200"
                                                    >
                                                        Editar
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleAlterarStatus(produto)}
                                                        disabled={alterandoStatus !== null || excluindo !== null}
                                                        className={`rounded-lg px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${
                                                            produto.ativo
                                                                ? "bg-orange-100 text-orange-700 hover:bg-orange-200"
                                                                : "bg-green-100 text-green-700 hover:bg-green-200"
                                                        }`}
                                                    >
                                                        {alterandoStatus === produto.id
                                                            ? "Aguarde..."
                                                            : produto.ativo
                                                                ? "Inativar"
                                                                : "Reativar"}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleExcluirProduto(produto)}
                                                        disabled={excluindo !== null}
                                                        className="rounded-lg bg-red-100 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-200 disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        {excluindo === produto.id ? "Excluindo..." : "Excluir"}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>

                                    ))
                                )}
                                </tbody>

                            </table>
                            <div className="mt-4 flex items-center gap-3">
                                <label className="text-sm font-medium text-gray-600">
                                    Produtos por página:
                                </label>

                                <select
                                    value={itensPorPagina}
                                    onChange={(e) => {
                                        setItensPorPagina(Number(e.target.value));
                                        setPaginaAtual(1);
                                    }}
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 outline-none focus:ring-2 focus:ring-green-600"
                                >
                                    <option value={5}>5</option>
                                    <option value={10}>10</option>
                                    <option value={20}>20</option>
                                    <option value={50}>50</option>
                                </select>
                                <span className="text-sm text-gray-500">
                                     Página {paginaAtual} de {Math.max(totalPaginas, 1)}
                                </span>

                                <button
                                    onClick={() => setPaginaAtual((pagina) => pagina - 1)}
                                    disabled={paginaAtual === 1}
                                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Anterior
                                </button>

                                <button
                                    onClick={() => setPaginaAtual((pagina) => pagina + 1)}
                                    disabled={paginaAtual >= totalPaginas}
                                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Próxima
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </main>
    );
}
