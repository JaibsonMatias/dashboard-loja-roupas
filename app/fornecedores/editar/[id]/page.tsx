
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";


import {
    buscarFornecedorPorId,
    atualizarFornecedor,
    Fornecedor,
} from "@/services/api";

function EditarFornecedorConteudo() {
    const params = useParams<{ id: string }>();
    const router = useRouter();

    const id = Number(params.id);

    const [fornecedor, setFornecedor] = useState<Fornecedor | null>(null);
    const [nome, setNome] = useState("");
    const [cnpj, setCnpj] = useState("");
    const [telefone, setTelefone] = useState("");
    const [email, setEmail] = useState("");
    const [endereco, setEndereco] = useState("");
    const [cidade, setCidade] = useState("");
    const [estado, setEstado] = useState("");

    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);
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

                if (!ativo) return;

                setFornecedor(dados);
                setNome(dados.nome ?? "");
                setCnpj(dados.cnpj ?? "");
                setTelefone(dados.telefone ?? "");
                setEmail(dados.email ?? "");
                setEndereco(dados.endereco ?? "");
                setCidade(dados.cidade ?? "");
                setEstado(dados.estado ?? "");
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

    async function salvarFornecedor(e: { preventDefault: () => void }) {
        e.preventDefault();

        setErro("");
        setSalvando(true);

        try {
            await atualizarFornecedor(id, {
                nome: nome.trim(),
                cnpj: cnpj.trim(),
                telefone: telefone.trim(),
                email: email.trim(),
                endereco: endereco.trim(),
                cidade: cidade.trim(),
                estado: estado.trim(),
            });

            router.push("/fornecedores");
        } catch {
            setErro("Não foi possível atualizar o fornecedor. Verifique os dados e tente novamente.");
        } finally {
            setSalvando(false);
        }
    }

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

                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">
                        Editar Fornecedor
                    </h1>

                    <p className="mt-2 text-gray-600">
                        Atualize as informações do fornecedor cadastrado.
                    </p>
                </div>

                <div className="rounded-xl bg-white p-6 shadow-sm">

                    <form onSubmit={salvarFornecedor} className="space-y-5">

                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700">
                                Nome do fornecedor *
                            </label>

                            <input
                                type="text"
                                value={nome}
                                onChange={(e) => setNome(e.target.value)}
                                required
                                maxLength={150}
                                className="w-full rounded-lg border border-gray-300 p-3 text-gray-800 outline-none"
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    CNPJ
                                </label>

                                <input
                                    type="text"
                                    value={cnpj}
                                    onChange={(e) => setCnpj(e.target.value)}
                                    maxLength={18}
                                    className="w-full rounded-lg border border-gray-300 p-3 text-gray-800 outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Telefone
                                </label>

                                <input
                                    type="text"
                                    value={telefone}
                                    onChange={(e) => setTelefone(e.target.value)}
                                    maxLength={20}
                                    className="w-full rounded-lg border border-gray-300 p-3 text-gray-800 outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    E-mail
                                </label>

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    maxLength={150}
                                    className="w-full rounded-lg border border-gray-300 p-3 text-gray-800 outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Estado
                                </label>

                                <input
                                    type="text"
                                    value={estado}
                                    onChange={(e) => setEstado(e.target.value)}
                                    maxLength={2}
                                    placeholder="Ex.: SP"
                                    className="w-full rounded-lg border border-gray-300 p-3 text-gray-800 outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Endereço
                                </label>

                                <input
                                    type="text"
                                    value={endereco}
                                    onChange={(e) => setEndereco(e.target.value)}
                                    className="w-full rounded-lg border border-gray-300 p-3 text-gray-800 outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-1 block text-sm font-medium text-gray-700">
                                    Cidade
                                </label>

                                <input
                                    type="text"
                                    value={cidade}
                                    onChange={(e) => setCidade(e.target.value)}
                                    maxLength={100}
                                    className="w-full rounded-lg border border-gray-300 p-3 text-gray-800 outline-none"
                                />
                            </div>

                        </div>

                        {erro && (
                            <p className="rounded-lg bg-red-100 p-3 text-sm text-red-700">
                                {erro}
                            </p>
                        )}

                        <div className="flex flex-wrap justify-end gap-3 border-t border-gray-200 pt-5">

                            <Link
                                href="/fornecedores"
                                className="rounded-lg border border-gray-300 px-5 py-3 font-medium text-gray-700 hover:bg-gray-100"
                            >
                                Cancelar
                            </Link>

                            <button
                                type="submit"
                                disabled={salvando}
                                className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {salvando ? "Salvando..." : "Salvar alterações"}
                            </button>

                        </div>

                    </form>

                </div>
            </div>
        </main>
    );
}
export default function EditarFornecedorPage() {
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
            <EditarFornecedorConteudo />
        </Suspense>
    );
}
