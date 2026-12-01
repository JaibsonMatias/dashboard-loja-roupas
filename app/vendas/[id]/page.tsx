
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import {
    buscarVenda,
    buscarItensVenda,
    Venda,
    ItemVenda
} from "@/services/api";

function DetalhesVendaConteudo() {

    const params = useParams();
    const router = useRouter();
    const id = Number(params.id);
    const [venda, setVenda] = useState<Venda | null>(null);
    const [itens, setItens] = useState<ItemVenda[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");



    useEffect(() => {
        let ativo = true;

        async function carregarVenda() {
            try {
                const resultado = await buscarVenda(id);
                const resultadoItens = await buscarItensVenda(id);

                if (ativo) {
                    setVenda(resultado);
                    setItens(resultadoItens);
                }

            } catch (error) {
                if (ativo) {
                    setErro(
                        error instanceof Error
                            ? error.message
                            : "Não foi possível carregar a venda."
                    );
                }
            } finally {
                if (ativo) {
                    setCarregando(false);
                }
            }
        }

        if (Number.isInteger(id) && id > 0) {
            void carregarVenda();
        }

        return () => {
            ativo = false;
        };

    }, [id]);



    function formatarData(data: string) {
        return new Date(data).toLocaleString("pt-BR");
    }

    function formatarMoeda(valor: number) {
        return valor.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL"
        });
    }
    if (!Number.isInteger(id) || id <= 0) {
        return (
            <main className="min-h-screen bg-gray-50 p-6">
                <div className="rounded-lg bg-red-100 p-4 text-red-700">
                    Número da venda inválido.
                </div>
            </main>
        );
    }

    if (carregando) {
        return (
            <main className="min-h-screen bg-gray-50 p-6">
                <p className="text-gray-600">
                    Carregando detalhes da venda...
                </p>
            </main>
        );
    }

    if (erro || !venda) {
        return (
            <main className="min-h-screen bg-gray-50 p-6">

                <div className="rounded-lg bg-red-100 p-4 text-red-700">
                    {erro || "Venda não encontrada."}
                </div>

                <button
                    type="button"
                    onClick={() => router.push("/vendas/historico")}
                    className="mt-5 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
                >
                    Voltar ao histórico
                </button>

            </main>
        );
    }

    return (
        <main className="min-h-screen bg-gray-50 p-6">

            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

                <div>
                    <h1 className="text-3xl font-bold text-gray-800">
                        Venda #{venda.id}
                    </h1>

                    <p className="mt-2 text-gray-500">
                        Detalhes completos da venda.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => router.push("/vendas/historico")}
                    className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
                >
                    Voltar ao histórico
                </button>

            </div>

            <section className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">

                <div className="rounded-xl bg-white p-5 shadow">
                    <p className="text-sm text-gray-500">Cliente</p>
                    <p className="mt-2 font-semibold text-gray-800">
                        {venda.cliente?.nome ?? "Não informado"}
                    </p>
                </div>

                <div className="rounded-xl bg-white p-5 shadow">
                    <p className="text-sm text-gray-500">Data da venda</p>
                    <p className="mt-2 font-semibold text-gray-800">
                        {formatarData(venda.dataVenda)}
                    </p>
                </div>

                <div className="rounded-xl bg-white p-5 shadow">
                    <p className="text-sm text-gray-500">Status</p>
                    <p className="mt-2 font-semibold text-gray-800">
                        {venda.status}
                    </p>
                </div>

            </section>

            <section className="rounded-xl bg-white p-5 shadow">

                <h2 className="mb-5 text-xl font-bold text-gray-800">
                    Produtos vendidos
                </h2>

                <div className="overflow-x-auto">

                    <table className="w-full text-left">

                        <thead className="bg-gray-100 text-sm text-gray-600">
                        <tr>
                            <th className="px-4 py-3 text-gray-600">Produto</th>
                            <th className="px-4 py-3 text-gray-600">Preço unitário</th>
                            <th className="px-4 py-3 text-gray-600">Quantidade</th>
                            <th className="px-4 py-3 text-gray-600">Subtotal</th>
                        </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">

                        {itens.map((item) => (

                            <tr key={item.id}>

                                <td className="px-4 py-4 font-medium text-gray-800">
                                    {item.nomeProduto}
                                </td>

                                <td className="px-4 py-4 text-gray-600">
                                    {formatarMoeda(item.precoUnitario)}
                                </td>

                                <td className="px-4 py-4 text-gray-600">
                                    {item.quantidade}
                                </td>

                                <td className="px-4 py-4 font-semibold text-gray-800">
                                    {formatarMoeda(item.subtotal)}
                                </td>

                            </tr>

                        ))}

                        </tbody>

                    </table>

                </div>

                <div className="mt-6 flex justify-end border-t border-gray-200 pt-5">

                    <div className="text-right">
                        <p className="text-sm text-gray-500">
                            Valor total da venda
                        </p>

                        <p className="mt-1 text-2xl font-bold text-green-700">
                            {formatarMoeda(venda.total)}
                        </p>
                    </div>

                </div>

            </section>

        </main>
    );
}

export default function DetalhesVendaPage() {
    return (
        <Suspense
            fallback={
                <main className="min-h-screen bg-gray-50 p-6">
                    <p className="text-gray-600">
                        Carregando detalhes da venda...
                    </p>
                </main>
            }
        >
            <DetalhesVendaConteudo />
        </Suspense>
    );
}
