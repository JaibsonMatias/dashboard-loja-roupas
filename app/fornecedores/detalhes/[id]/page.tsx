
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import {
    buscarFornecedorPorId,
    Fornecedor,
} from "@/services/api";

function DetalhesFornecedorConteudo() {
    const params = useParams<{ id: string }>();
    const id = Number(params.id);

    const [fornecedor, setFornecedor] = useState<Fornecedor | null>(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        let ativo = true;

        async function carregarFornecedor() {
            try {
                if (!Number.isInteger(id) || id <= 0) {
                    if (ativo) {
                        setErro("ID do fornecedor inválido.");
                        setCarregando(false);
                    }
                    return;
                }

                const dados = await buscarFornecedorPorId(id);

                if (ativo) {
                    setFornecedor(dados);
                }
            } catch {
                if (ativo) {
                    setErro("Não foi possível carregar os dados do fornecedor.");
                }
            } finally {
                if (ativo) {
                    setCarregando(false);
                }
            }
        }

        void carregarFornecedor();

        return () => {
            ativo = false;
        };
    }, [id]);

    if (carregando) {
        return (
            <main className="min-h-screen bg-gray-100 p-8">
                <div className="mx-auto max-w-4xl">
                    <p className="text-gray-600">Carregando fornecedor...</p>
                </div>
            </main>
        );
    }

    if (!fornecedor) {
        return (
            <main className="min-h-screen bg-gray-100 p-8">
                <div className="mx-auto max-w-4xl rounded-xl bg-white p-6 shadow-sm">
                    <p className="mb-4 text-red-600">{erro}</p>

                    <Link
                        href="/fornecedores"
                        className="font-medium text-blue-600 hover:underline"
                    >
                        Voltar para fornecedores
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-gray-100 p-8">
            <div className="mx-auto max-w-4xl">

                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">
                            Detalhes do Fornecedor
                        </h1>

                        <p className="mt-2 text-gray-600">
                            Visualize todas as informações do fornecedor.
                        </p>
                    </div>

                    <Link
                        href={`/fornecedores/editar/${fornecedor.id}`}
                        className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
                    >
                        Editar fornecedor
                    </Link>
                </div>

                <div className="rounded-xl bg-white p-6 shadow-sm">

                    <div className="mb-6 flex items-center justify-between border-b border-gray-200 pb-5">
                        <h2 className="text-xl font-semibold text-gray-800">
                            Informações cadastrais
                        </h2>

                        <span
                            className={`rounded-full px-3 py-1 text-sm font-medium ${
                                fornecedor.ativo
                                    ? "bg-green-100 text-green-700"
                                    : "bg-red-100 text-red-700"
                            }`}
                        >
                            {fornecedor.ativo ? "Ativo" : "Inativo"}
                        </span>
                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

                        <div>
                            <p className="text-sm text-gray-500">
                                Nome do fornecedor
                            </p>
                            <p className="mt-1 font-medium text-gray-800">
                                {fornecedor.nome || "Não informado"}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">CNPJ</p>
                            <p className="mt-1 font-medium text-gray-800">
                                {fornecedor.cnpj || "Não informado"}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Telefone</p>
                            <p className="mt-1 font-medium text-gray-800">
                                {fornecedor.telefone || "Não informado"}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">E-mail</p>
                            <p className="mt-1 font-medium text-gray-800">
                                {fornecedor.email || "Não informado"}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Endereço</p>
                            <p className="mt-1 font-medium text-gray-800">
                                {fornecedor.endereco || "Não informado"}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Cidade</p>
                            <p className="mt-1 font-medium text-gray-800">
                                {fornecedor.cidade || "Não informado"}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Estado</p>
                            <p className="mt-1 font-medium text-gray-800">
                                {fornecedor.estado || "Não informado"}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Situação</p>
                            <p className="mt-1 font-medium text-gray-800">
                                {fornecedor.ativo ? "Ativo" : "Inativo"}
                            </p>
                        </div>

                    </div>

                    <div className="mt-8 flex justify-end border-t border-gray-200 pt-5">
                        <Link
                            href="/fornecedores"
                            className="rounded-lg border border-gray-300 px-5 py-3 font-medium text-gray-700 hover:bg-gray-100"
                        >
                            Voltar
                        </Link>
                    </div>

                </div>
            </div>
        </main>
    );
}

export default function DetalhesFornecedorPage() {
    return (
        <Suspense
            fallback={
                <main className="min-h-screen bg-gray-100 p-8">
                    <div className="mx-auto max-w-4xl">
                        <p className="text-gray-600">
                            Carregando página...
                        </p>
                    </div>
                </main>
            }
        >
            <DetalhesFornecedorConteudo />
        </Suspense>
    );
}
