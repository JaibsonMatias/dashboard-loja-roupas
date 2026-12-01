
"use client";


import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    Fornecedor,
    listarFornecedores,
    inativarFornecedor,
    reativarFornecedor,
    excluirFornecedor,
} from "@/services/api";

export default function FornecedoresPage() {
    const router = useRouter();

    const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [pesquisa, setPesquisa] = useState("");
    const [statusFiltro, setStatusFiltro] = useState("Todos");
    const [ordenacao, setOrdenacao] = useState("nome-asc");
    const [paginaAtual, setPaginaAtual] = useState(1);
    const [itensPorPagina, setItensPorPagina] = useState(10);
    const [excluindo, setExcluindo] = useState<number | null>(null);
    const [alterandoStatus, setAlterandoStatus] = useState<number | null>(null);

    async function carregarFornecedores() {
        try {
            setErro("");
            const dados = await listarFornecedores();
            setFornecedores(dados);
        } catch (error) {
            console.error(error);
            setErro("Não foi possível carregar os fornecedores. Verifique se o backend está ligado.");
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        let ativo = true;

        async function carregar() {
            try {
                const dados = await listarFornecedores();

                if (ativo) {
                    setFornecedores(dados);
                    setErro("");
                }
            } catch (error) {
                console.error(error);

                if (ativo) {
                    setErro("Não foi possível carregar os fornecedores. Verifique se o backend está ligado.");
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

    const fornecedoresFiltrados = fornecedores.filter((fornecedor) => {
        const termo = pesquisa.toLowerCase().trim();

        const correspondePesquisa =
            fornecedor.nome.toLowerCase().includes(termo) ||
            (fornecedor.cnpj || "").toLowerCase().includes(termo) ||
            (fornecedor.email || "").toLowerCase().includes(termo);

        const correspondeStatus =
            statusFiltro === "Todos" ||
            (statusFiltro === "Ativos" && fornecedor.ativo) ||
            (statusFiltro === "Inativos" && !fornecedor.ativo);

        return correspondePesquisa && correspondeStatus;
    });

    const fornecedoresOrdenados = [...fornecedoresFiltrados].sort((a, b) => {
        switch (ordenacao) {
            case "nome-desc":
                return b.nome.localeCompare(a.nome);

            case "cidade-asc":
                return (a.cidade || "").localeCompare(b.cidade || "");

            case "cidade-desc":
                return (b.cidade || "").localeCompare(a.cidade || "");

            default:
                return a.nome.localeCompare(b.nome);
        }
    });

    const totalPaginas = Math.ceil(
        fornecedoresOrdenados.length / itensPorPagina
    );

    const indiceInicial = (paginaAtual - 1) * itensPorPagina;

    const fornecedoresPaginados = fornecedoresOrdenados.slice(
        indiceInicial,
        indiceInicial + itensPorPagina
    );

    async function handleAlterarStatus(fornecedor: Fornecedor) {
        const vaiInativar = fornecedor.ativo;

        const confirmar = window.confirm(
            vaiInativar
                ? `Deseja realmente inativar o fornecedor "${fornecedor.nome}"?`
                : `Deseja reativar o fornecedor "${fornecedor.nome}"?`
        );

        if (!confirmar) return;

        try {
            setAlterandoStatus(fornecedor.id);
            setErro("");

            const atualizado = vaiInativar
                ? await inativarFornecedor(fornecedor.id)
                : await reativarFornecedor(fornecedor.id);

            setFornecedores((atuais) =>
                atuais.map((item) =>
                    item.id === fornecedor.id ? atualizado : item
                )
            );
        } catch (error) {
            console.error(error);
            setErro("Não foi possível alterar o status do fornecedor.");
        } finally {
            setAlterandoStatus(null);
        }
    }

    async function handleExcluirFornecedor(fornecedor: Fornecedor) {
        const confirmar = window.confirm(
            `Tem certeza que deseja excluir o fornecedor "${fornecedor.nome}"?`
        );

        if (!confirmar) return;

        try {
            setExcluindo(fornecedor.id);
            setErro("");

            await excluirFornecedor(fornecedor.id);

            setFornecedores((atuais) =>
                atuais.filter((item) => item.id !== fornecedor.id)
            );
        } catch (error) {
            console.error(error);
            setErro("Não foi possível excluir o fornecedor.");
        } finally {
            setExcluindo(null);
        }
    }

    return (
        <main className="min-h-screen bg-gray-100 p-8">
            <div className="mx-auto max-w-7xl">

                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">
                            Fornecedores
                        </h1>
                        <p className="mt-2 text-gray-500">
                            Consulte e gerencie os fornecedores da loja.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <button
                            onClick={() => router.push("/fornecedores/novo")}
                            className="rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800"
                        >
                            + Novo Fornecedor
                        </button>

                        <button
                            onClick={carregarFornecedores}
                            className="rounded-lg bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800"
                        >
                            Atualizar lista
                        </button>
                    </div>
                </div>

                <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="rounded-xl bg-white p-5 shadow-sm">
                        <p className="text-sm text-gray-500">Total de fornecedores</p>
                        <p className="mt-2 text-3xl font-bold text-gray-800">
                            {fornecedores.length}
                        </p>
                    </div>

                    <div className="rounded-xl bg-white p-5 shadow-sm">
                        <p className="text-sm text-gray-500">Fornecedores ativos</p>
                        <p className="mt-2 text-3xl font-bold text-green-700">
                            {fornecedores.filter((f) => f.ativo).length}
                        </p>
                    </div>

                    <div className="rounded-xl bg-white p-5 shadow-sm">
                        <p className="text-sm text-gray-500">Fornecedores inativos</p>
                        <p className="mt-2 text-3xl font-bold text-red-600">
                            {fornecedores.filter((f) => !f.ativo).length}
                        </p>
                    </div>
                </div>

                <div className="mb-6 grid grid-cols-1 gap-4 rounded-xl bg-white p-5 shadow-sm md:grid-cols-3">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-600">
                            Pesquisar fornecedor
                        </label>
                        <input
                            type="text"
                            value={pesquisa}
                            onChange={(e) => {
                                setPesquisa(e.target.value);
                                setPaginaAtual(1);
                            }}
                            placeholder="Nome, CNPJ ou e-mail..."
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 outline-none focus:ring-2 focus:ring-green-600"
                        />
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
                            <option value="cidade-asc">Cidade (A–Z)</option>
                            <option value="cidade-desc">Cidade (Z–A)</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-hidden rounded-xl bg-white shadow-sm">
                    {carregando ? (
                        <p className="p-8 text-center text-gray-500">
                            Carregando fornecedores...
                        </p>
                    ) : erro ? (
                        <div className="p-8 text-center">
                            <p className="mb-4 text-red-600">{erro}</p>
                            <button
                                onClick={carregarFornecedores}
                                className="rounded-lg bg-green-700 px-4 py-2 text-white"
                            >
                                Tentar novamente
                            </button>
                        </div>
                    ) : fornecedores.length === 0 ? (
                        <p className="p-8 text-center text-gray-500">
                            Nenhum fornecedor cadastrado.
                        </p>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    <thead className="bg-gray-50 text-gray-600">
                                    <tr>
                                        <th className="p-4">Nome</th>
                                        <th className="p-4">CNPJ</th>
                                        <th className="p-4">Telefone</th>
                                        <th className="p-4">Cidade</th>
                                        <th className="p-4">Status</th>
                                        <th className="p-4">Ações</th>
                                    </tr>
                                    </thead>

                                    <tbody className="divide-y divide-gray-100">
                                    {fornecedoresOrdenados.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="p-8 text-center text-gray-500">
                                                Nenhum fornecedor encontrado com os filtros selecionados.
                                            </td>
                                        </tr>
                                    ) : (
                                        fornecedoresPaginados.map((fornecedor) => (
                                            <tr key={fornecedor.id} className="hover:bg-gray-50">
                                                <td className="p-4">
                                                    <p className="font-semibold text-gray-800">
                                                        {fornecedor.nome}
                                                    </p>
                                                    <p className="text-xs text-gray-400">
                                                        {fornecedor.email || "Sem e-mail"}
                                                    </p>
                                                </td>

                                                <td className="p-4 text-gray-600">
                                                    {fornecedor.cnpj || "Não informado"}
                                                </td>

                                                <td className="p-4 text-gray-600">
                                                    {fornecedor.telefone || "Não informado"}
                                                </td>

                                                <td className="p-4 text-gray-600">
                                                    {fornecedor.cidade
                                                        ? `${fornecedor.cidade}${fornecedor.estado ? ` - ${fornecedor.estado}` : ""}`
                                                        : "Não informada"}
                                                </td>

                                                <td className="p-4">
                                                        <span
                                                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                                fornecedor.ativo
                                                                    ? "bg-green-100 text-green-700"
                                                                    : "bg-red-100 text-red-700"
                                                            }`}
                                                        >
                                                            {fornecedor.ativo ? "Ativo" : "Inativo"}
                                                        </span>
                                                </td>

                                                <td className="p-4">
                                                    <div className="flex flex-wrap gap-2">

                                                        <button
                                                            type="button"
                                                            onClick={() => router.push(`/fornecedores/detalhes/${fornecedor.id}`)}
                                                            className="rounded-lg bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-200"
                                                        >
                                                            Detalhes
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => router.push(`/fornecedores/editar/${fornecedor.id}`)}
                                                            className="rounded-lg bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-200"
                                                        >
                                                            Editar
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => handleAlterarStatus(fornecedor)}
                                                            disabled={alterandoStatus !== null || excluindo !== null}
                                                            className={`rounded-lg px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${
                                                                fornecedor.ativo
                                                                    ? "bg-orange-100 text-orange-700 hover:bg-orange-200"
                                                                    : "bg-green-100 text-green-700 hover:bg-green-200"
                                                            }`}
                                                        >
                                                            {alterandoStatus === fornecedor.id
                                                                ? "Aguarde..."
                                                                : fornecedor.ativo
                                                                    ? "Inativar"
                                                                    : "Reativar"}
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => handleExcluirFornecedor(fornecedor)}
                                                            disabled={excluindo !== null || alterandoStatus !== null}
                                                            className="rounded-lg bg-red-100 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-200 disabled:cursor-not-allowed disabled:opacity-50"
                                                        >
                                                            {excluindo === fornecedor.id
                                                                ? "Excluindo..."
                                                                : "Excluir"}
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                    </tbody>
                                </table>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 p-4">
                                <label className="text-sm font-medium text-gray-600">
                                    Fornecedores por página:
                                </label>

                                <select
                                    value={itensPorPagina}
                                    onChange={(e) => {
                                        setItensPorPagina(Number(e.target.value));
                                        setPaginaAtual(1);
                                    }}
                                    className="rounded-lg border border-gray-300 px-3 py-2 text-gray-800 outline-none focus:ring-2 focus:ring-green-600"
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
                        </>
                    )}
                </div>
            </div>
        </main>
    );
}
