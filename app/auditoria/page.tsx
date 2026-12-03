"use client";

import { useEffect, useState } from "react";
import { AuditoriaOperacao, listarAuditoria, Pagina } from "@/services/api";

const TAMANHO_PAGINA = 20;

function formatarData(data: string) {
    return new Intl.DateTimeFormat("pt-BR", {
        dateStyle: "short",
        timeStyle: "short",
    }).format(new Date(data));
}

export default function AuditoriaPage() {
    const [pagina, setPagina] = useState<Pagina<AuditoriaOperacao> | null>(null);
    const [paginaAtual, setPaginaAtual] = useState(0);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [tentativa, setTentativa] = useState(0);

    useEffect(() => {
        let ativo = true;

        async function carregar() {
            try {
                const dados = await listarAuditoria(paginaAtual, TAMANHO_PAGINA);
                if (ativo) {
                    setPagina(dados);
                    setErro("");
                }
            } catch (error) {
                if (ativo) {
                    setErro(error instanceof Error
                        ? error.message
                        : "Não foi possível carregar a auditoria.");
                }
            } finally {
                if (ativo) setCarregando(false);
            }
        }

        void carregar();
        return () => {
            ativo = false;
        };
    }, [paginaAtual, tentativa]);

    return (
        <main className="min-h-screen bg-slate-50 p-6 sm:p-8">
            <div className="mx-auto max-w-7xl">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold text-slate-900">
                        Auditoria de operações
                    </h1>
                    <p className="mt-2 text-slate-600">
                        Histórico de alterações realizadas por usuários autenticados.
                    </p>
                </header>

                {erro ? (
                    <section className="rounded-xl border border-red-200 bg-white p-6" role="alert">
                        <p className="font-medium text-red-700">{erro}</p>
                        <button
                            type="button"
                            onClick={() => {
                                setCarregando(true);
                                setTentativa((valor) => valor + 1);
                            }}
                            className="mt-4 rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-800"
                        >
                            Tentar novamente
                        </button>
                    </section>
                ) : carregando ? (
                    <p className="rounded-xl bg-white p-8 text-center text-slate-600">
                        Carregando histórico de auditoria...
                    </p>
                ) : pagina && pagina.content.length > 0 ? (
                    <>
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                            <p className="text-sm text-slate-600">
                                {pagina.totalElements} operação(ões) registrada(s)
                            </p>
                            <p className="text-sm text-slate-600">
                                Página {pagina.number + 1} de {Math.max(pagina.totalPages, 1)}
                            </p>
                        </div>

                        <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
                            <table className="min-w-full divide-y divide-slate-200">
                                <thead className="bg-slate-100">
                                    <tr>
                                        <th scope="col" className="px-5 py-3 text-left text-xs font-semibold uppercase text-slate-600">Data e hora</th>
                                        <th scope="col" className="px-5 py-3 text-left text-xs font-semibold uppercase text-slate-600">Usuário</th>
                                        <th scope="col" className="px-5 py-3 text-left text-xs font-semibold uppercase text-slate-600">Operação</th>
                                        <th scope="col" className="px-5 py-3 text-left text-xs font-semibold uppercase text-slate-600">Recurso</th>
                                        <th scope="col" className="px-5 py-3 text-left text-xs font-semibold uppercase text-slate-600">Status HTTP</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {pagina.content.map((registro) => (
                                        <tr key={registro.id} className="hover:bg-slate-50">
                                            <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-600">{formatarData(registro.dataHora)}</td>
                                            <td className="px-5 py-4 text-sm font-medium text-slate-900">{registro.usuario}</td>
                                            <td className="px-5 py-4 text-sm text-slate-700">{registro.metodo}</td>
                                            <td className="max-w-md break-all px-5 py-4 text-sm text-slate-700">{registro.recurso}</td>
                                            <td className="px-5 py-4 text-sm">
                                                <span className={registro.statusHttp >= 400
                                                    ? "rounded-full bg-red-100 px-2.5 py-1 font-semibold text-red-700"
                                                    : "rounded-full bg-green-100 px-2.5 py-1 font-semibold text-green-700"}>
                                                    {registro.statusHttp}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="mt-5 flex items-center justify-between">
                            <button
                                type="button"
                                disabled={pagina.first || carregando}
                                onClick={() => {
                                    setCarregando(true);
                                    setPaginaAtual((valor) => Math.max(0, valor - 1));
                                }}
                                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Anterior
                            </button>
                            <button
                                type="button"
                                disabled={pagina.last || carregando}
                                onClick={() => {
                                    setCarregando(true);
                                    setPaginaAtual((valor) => valor + 1);
                                }}
                                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Próxima
                            </button>
                        </div>
                    </>
                ) : (
                    <p className="rounded-xl bg-white p-8 text-center text-slate-600">
                        Nenhuma operação registrada até o momento.
                    </p>
                )}
            </div>
        </main>
    );
}
