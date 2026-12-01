"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/services/api";

export default function LoginPage() {
    const router = useRouter();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(false);

    async function entrar(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setErro("");
        setCarregando(true);
        try {
            await login(username.trim(), password);
            router.replace("/");
        } catch (error) {
            setErro(error instanceof Error ? error.message : "Não foi possível entrar.");
        } finally {
            setCarregando(false);
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
            <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
                <div className="mb-8 text-center">
                    <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
                        Loja de Roupas
                    </p>
                    <h1 className="mt-2 text-3xl font-bold text-slate-900">
                        Acessar dashboard
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        Informe suas credenciais administrativas para continuar.
                    </p>
                </div>

                {erro && (
                    <div className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">
                        {erro}
                    </div>
                )}

                <form onSubmit={entrar} className="space-y-5">
                    <div>
                        <label htmlFor="username" className="mb-2 block text-sm font-medium text-slate-700">
                            Usuário
                        </label>
                        <input
                            id="username"
                            value={username}
                            onChange={(event) => setUsername(event.target.value)}
                            autoComplete="username"
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">
                            Senha
                        </label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            autoComplete="current-password"
                            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={carregando}
                        className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {carregando ? "Entrando..." : "Entrar"}
                    </button>
                </form>
            </section>
        </main>
    );
}
