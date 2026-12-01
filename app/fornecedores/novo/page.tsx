
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { cadastrarFornecedor } from "@/services/api";

export default function NovoFornecedorPage() {
    const router = useRouter();

    const [nome, setNome] = useState("");
    const [cnpj, setCnpj] = useState("");
    const [telefone, setTelefone] = useState("");
    const [email, setEmail] = useState("");
    const [endereco, setEndereco] = useState("");
    const [cidade, setCidade] = useState("");
    const [estado, setEstado] = useState("");
    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);

    async function salvarFornecedor(e: { preventDefault: () => void }) {
        e.preventDefault();

        try {
            setSalvando(true);
            setErro("");

            await cadastrarFornecedor({
                nome: nome.trim(),
                cnpj: cnpj.trim(),
                telefone: telefone.trim(),
                email: email.trim(),
                endereco: endereco.trim(),
                cidade: cidade.trim(),
                estado: estado.trim(),
            });

            router.push("/fornecedores");
        } catch (error) {
            console.error(error);
            setErro("Não foi possível cadastrar o fornecedor. Verifique os dados e tente novamente.");
        } finally {
            setSalvando(false);
        }
    }

    const campoClasse =
        "w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 outline-none focus:ring-2 focus:ring-blue-500";

    const labelClasse =
        "mb-2 block text-sm font-medium text-gray-600";

    return (
        <main className="min-h-screen bg-gray-100 p-8">
            <div className="mx-auto max-w-4xl">

                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">
                        Novo Fornecedor
                    </h1>

                    <p className="mt-2 text-gray-500">
                        Preencha os dados para cadastrar um novo fornecedor.
                    </p>
                </div>

                <form
                    onSubmit={salvarFornecedor}
                    className="space-y-6 rounded-xl bg-white p-6 shadow-sm"
                >
                    <div>
                        <h2 className="mb-4 text-lg font-semibold text-gray-800">
                            Informações do fornecedor
                        </h2>

                        <div>
                            <label className={labelClasse}>
                                Nome *
                            </label>

                            <input
                                type="text"
                                value={nome}
                                onChange={(e) => setNome(e.target.value)}
                                maxLength={150}
                                required
                                className={campoClasse}
                                placeholder="Nome do fornecedor"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        <div>
                            <label className={labelClasse}>
                                CNPJ
                            </label>

                            <input
                                type="text"
                                value={cnpj}
                                onChange={(e) => setCnpj(e.target.value)}
                                maxLength={18}
                                className={campoClasse}
                                placeholder="00.000.000/0000-00"
                            />
                        </div>

                        <div>
                            <label className={labelClasse}>
                                Telefone
                            </label>

                            <input
                                type="text"
                                value={telefone}
                                onChange={(e) => setTelefone(e.target.value)}
                                maxLength={20}
                                className={campoClasse}
                                placeholder="(00) 00000-0000"
                            />
                        </div>

                        <div>
                            <label className={labelClasse}>
                                E-mail
                            </label>

                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                maxLength={150}
                                className={campoClasse}
                                placeholder="fornecedor@email.com"
                            />
                        </div>

                        <div>
                            <label className={labelClasse}>
                                Estado (UF)
                            </label>

                            <input
                                type="text"
                                value={estado}
                                onChange={(e) => setEstado(e.target.value.toUpperCase())}
                                maxLength={2}
                                className={campoClasse}
                                placeholder="SP"
                            />
                        </div>
                    </div>

                    <div>
                        <label className={labelClasse}>
                            Endereço
                        </label>

                        <input
                            type="text"
                            value={endereco}
                            onChange={(e) => setEndereco(e.target.value)}
                            maxLength={255}
                            className={campoClasse}
                            placeholder="Rua, número e bairro"
                        />
                    </div>

                    <div>
                        <label className={labelClasse}>
                            Cidade
                        </label>

                        <input
                            type="text"
                            value={cidade}
                            onChange={(e) => setCidade(e.target.value)}
                            maxLength={100}
                            className={campoClasse}
                            placeholder="Nome da cidade"
                        />
                    </div>

                    {erro && (
                        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                            {erro}
                        </div>
                    )}

                    <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-5">
                        <Link
                            href="/fornecedores"
                            className="rounded-lg border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-100"
                        >
                            Cancelar
                        </Link>

                        <button
                            type="submit"
                            disabled={salvando}
                            className="rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {salvando ? "Salvando..." : "Cadastrar fornecedor"}
                        </button>
                    </div>
                </form>
            </div>
        </main>
    );
}
