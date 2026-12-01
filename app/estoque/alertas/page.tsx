
"use client";

import { useEffect, useState } from "react";

import {
    ProdutoEstoqueBaixo,
    buscarProdutosEstoqueBaixo,
} from "@/services/api";

export default function AlertasEstoquePage() {
    const [produtos, setProdutos] = useState<ProdutoEstoqueBaixo[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    async function carregarAlertas() {
        try {
            setCarregando(true);
            setErro("");

            const dados = await buscarProdutosEstoqueBaixo();
            setProdutos(dados);
        } catch (error) {
            console.error(error);
            setErro("Não foi possível carregar os alertas de estoque.");
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        let ativo = true;

        async function carregar() {
            try {
                const dados = await buscarProdutosEstoqueBaixo();

                if (ativo) {
                    setProdutos(dados);
                    setErro("");
                }
            } catch (error) {
                console.error(error);

                if (ativo) {
                    setErro("Não foi possível carregar os alertas de estoque.");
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

    const produtosSemEstoque = produtos.filter(
        (produto) => produto.quantidadeEstoque === 0
    ).length;

    return (
        <main className="min-h-screen bg-gray-100 p-4 md:p-8">
            <div className="mx-auto max-w-7xl">

                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">
                            Alertas de Estoque
                        </h1>

                        <p className="mt-2 text-gray-500">
                            Consulte os produtos que precisam de reposição.
                        </p>
                    </div>

                    <button
                        onClick={carregarAlertas}
                        disabled={carregando}
                        className="rounded-lg bg-green-700 px-5 py-3 font-semibold text-white hover:bg-green-800 disabled:opacity-50"
                    >
                        {carregando ? "Atualizando..." : "Atualizar alertas"}
                    </button>
                </div>

                {carregando ? (
                    <div className="rounded-xl bg-white p-8 text-center text-gray-500 shadow-sm">
                        Carregando alertas...
                    </div>
                ) : erro ? (
                    <div className="rounded-xl bg-white p-8 text-center shadow-sm">
                        <p className="mb-4 text-red-600">{erro}</p>

                        <button
                            onClick={carregarAlertas}
                            className="rounded-lg bg-green-700 px-4 py-2 text-white hover:bg-green-800"
                        >
                            Tentar novamente
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="rounded-xl bg-white p-5 shadow-sm">
                                <p className="text-sm text-gray-500">
                                    Produtos com estoque baixo
                                </p>

                                <p className="mt-2 text-3xl font-bold text-yellow-600">
                                    {produtos.length}
                                </p>
                            </div>

                            <div className="rounded-xl bg-white p-5 shadow-sm">
                                <p className="text-sm text-gray-500">
                                    Produtos sem estoque
                                </p>

                                <p className="mt-2 text-3xl font-bold text-red-600">
                                    {produtosSemEstoque}
                                </p>
                            </div>
                        </div>

                        <div className="overflow-hidden rounded-xl bg-white shadow-sm">
                            {produtos.length === 0 ? (
                                <p className="p-8 text-center text-green-700">
                                    Todos os produtos ativos estão com estoque acima do mínimo.
                                </p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead className="bg-gray-50 text-gray-600">
                                        <tr>
                                            <th className="p-4">Produto</th>
                                            <th className="p-4">Estoque atual</th>
                                            <th className="p-4">Estoque mínimo</th>
                                            <th className="p-4">Situação</th>
                                        </tr>
                                        </thead>

                                        <tbody className="divide-y divide-gray-100">
                                        {produtos.map((produto) => (
                                            <tr
                                                key={produto.id}
                                                className="hover:bg-gray-50"
                                            >
                                                <td className="p-4 font-semibold text-gray-800">
                                                    {produto.nome}
                                                </td>

                                                <td className="p-4 text-gray-600">
                                                    {produto.quantidadeEstoque}
                                                </td>

                                                <td className="p-4 text-gray-600">
                                                    {produto.estoqueMinimo}
                                                </td>

                                                <td className="p-4">
                                                    {produto.quantidadeEstoque === 0 ? (
                                                        <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                                                                Sem estoque
                                                            </span>
                                                    ) : (
                                                        <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-700">
                                                                Estoque baixo
                                                            </span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </main>
    );
}
