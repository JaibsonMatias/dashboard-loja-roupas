"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
    listarVendasPaginadas,
    Pagina,
    Venda,
} from "@/services/api";

const ITENS_POR_PAGINA = 10;

export default function HistoricoVendasPage() {
    const [paginaAtual, setPaginaAtual] = useState(0);
    const [dadosPagina, setDadosPagina] = useState<Pagina<Venda> | null>(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [tentativa, setTentativa] = useState(0);

    useEffect(() => {
        let ativo = true;

        async function carregarVendas() {
            try {
                setCarregando(true);
                setErro("");
                const resultado = await listarVendasPaginadas(
                    paginaAtual,
                    ITENS_POR_PAGINA
                );

                if (ativo) {
                    setDadosPagina(resultado);
                }
            } catch (error) {
                if (ativo) {
                    setErro(
                        error instanceof Error
                            ? error.message
                            : "Não foi possível carregar as vendas."
                    );
                }
            } finally {
                if (ativo) {
                    setCarregando(false);
                }
            }
        }

        const agendamento = window.setTimeout(() => {
            void carregarVendas();
        }, 0);

        return () => {
            ativo = false;
            window.clearTimeout(agendamento);
        };
    }, [paginaAtual, tentativa]);

    function formatarData(data: string) {
        return new Date(data).toLocaleString("pt-BR");
    }

    function formatarMoeda(valor: number) {
        return valor.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL",
        });
    }

    const vendas = dadosPagina?.content ?? [];
    const totalPaginas = dadosPagina?.totalPages ?? 0;
    const totalVendas = dadosPagina?.totalElements ?? 0;

    return (
        <main className="min-h-screen bg-gray-50 p-6">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">
                        Histórico de Vendas
                    </h1>
                    <p className="mt-2 text-gray-500">
                        Consulte as vendas realizadas na loja, com navegação por páginas.
                    </p>
                </div>
                <Link
                    href="/vendas"
                    className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
                >
                    Nova Venda
                </Link>
            </div>

            {carregando && (
                <p className="text-gray-500" role="status">
                    Carregando vendas...
                </p>
            )}

            {erro && (
                <div className="rounded-lg bg-red-100 p-4 text-red-700" role="alert">
                    <p>{erro}</p>
                    <button
                        type="button"
                        onClick={() => setTentativa((atual) => atual + 1)}
                        className="mt-3 rounded-lg bg-red-700 px-4 py-2 font-semibold text-white hover:bg-red-800"
                    >
                        Tentar novamente
                    </button>
                </div>
            )}

            {!carregando && !erro && vendas.length === 0 && (
                <div className="rounded-lg bg-white p-8 text-center shadow">
                    <p className="text-gray-500">Nenhuma venda encontrada.</p>
                </div>
            )}

            {!carregando && !erro && vendas.length > 0 && (
                <>
                    <div className="overflow-x-auto rounded-xl bg-white shadow">
                        <table className="w-full text-left">
                            <thead className="bg-gray-100 text-sm text-gray-600">
                                <tr>
                                    <th className="px-5 py-4">Venda</th>
                                    <th className="px-5 py-4">Cliente</th>
                                    <th className="px-5 py-4">Data</th>
                                    <th className="px-5 py-4">Produtos</th>
                                    <th className="px-5 py-4">Total</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4">Ações</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {vendas.map((venda) => (
                                    <tr key={venda.id} className="hover:bg-gray-50">
                                        <td className="px-5 py-4 font-semibold text-gray-800">
                                            #{venda.id}
                                        </td>
                                        <td className="px-5 py-4 text-gray-700">
                                            {venda.cliente?.nome ?? "Cliente não informado"}
                                        </td>
                                        <td className="px-5 py-4 text-gray-600">
                                            {formatarData(venda.dataVenda)}
                                        </td>
                                        <td className="px-5 py-4 text-gray-700">
                                            {venda.itens?.length ?? 0} item(ns)
                                        </td>
                                        <td className="px-5 py-4 font-semibold text-gray-800">
                                            {formatarMoeda(venda.total)}
                                        </td>
                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                    venda.status === "FINALIZADA"
                                                        ? "bg-green-100 text-green-700"
                                                        : "bg-red-100 text-red-700"
                                                }`}
                                            >
                                                {venda.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4">
                                            <Link
                                                href={`/vendas/${venda.id}`}
                                                className="font-semibold text-blue-600 hover:text-blue-800"
                                            >
                                                Detalhes
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-gray-600" aria-live="polite">
                            {totalVendas === 0
                                ? "Nenhuma venda"
                                : `Mostrando ${paginaAtual * ITENS_POR_PAGINA + 1}–${Math.min(
                                    (paginaAtual + 1) * ITENS_POR_PAGINA,
                                    totalVendas
                                )} de ${totalVendas} vendas`}
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setPaginaAtual((atual) => Math.max(0, atual - 1))}
                                disabled={carregando || paginaAtual === 0}
                                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Anterior
                            </button>
                            <span className="min-w-24 text-center text-sm text-gray-600">
                                Página {totalPaginas === 0 ? 0 : paginaAtual + 1} de {totalPaginas}
                            </span>
                            <button
                                type="button"
                                onClick={() => setPaginaAtual((atual) => Math.min(totalPaginas - 1, atual + 1))}
                                disabled={carregando || paginaAtual >= totalPaginas - 1}
                                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Próxima
                            </button>
                        </div>
                    </div>
                </>
            )}
        </main>
    );
}
