
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
    listarVendas,
    Venda
} from "@/services/api";

export default function HistoricoVendasPage() {

    const [vendas, setVendas] = useState<Venda[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {

        async function carregarVendas() {
            try {
                setCarregando(true);
                setErro("");

                const resultado = await listarVendas();

                setVendas(resultado);

            } catch (error) {
                setErro(
                    error instanceof Error
                        ? error.message
                        : "Não foi possível carregar as vendas."
                );
            } finally {
                setCarregando(false);
            }
        }

        void carregarVendas();

    }, []);

    function formatarData(data: string) {
        return new Date(data).toLocaleString("pt-BR");
    }

    function formatarMoeda(valor: number) {
        return valor.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    }

    return (
        <main className="min-h-screen bg-gray-50 p-6">

            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

                <div>
                    <h1 className="text-3xl font-bold text-gray-800">
                        Histórico de Vendas
                    </h1>

                    <p className="mt-2 text-gray-500">
                        Consulte todas as vendas realizadas na loja.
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
                <p className="text-gray-500">
                    Carregando vendas...
                </p>
            )}

            {erro && (
                <div className="rounded-lg bg-red-100 p-4 text-red-700">
                    {erro}
                </div>
            )}

            {!carregando && !erro && vendas.length === 0 && (
                <div className="rounded-lg bg-white p-8 text-center shadow">
                    <p className="text-gray-500">
                        Nenhuma venda encontrada.
                    </p>
                </div>
            )}

            {!carregando && !erro && vendas.length > 0 && (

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

            )}

        </main>
    );
}
