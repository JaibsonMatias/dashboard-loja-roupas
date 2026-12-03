
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { logout } from "@/services/api";


export default function Navigation() {
    const pathname = usePathname();
    const router = useRouter();

    if (pathname === "/login") return null;

    const links = [
        { href: "/", label: "Dashboard" },
        { href: "/produtos", label: "Produtos" },
        { href: "/fornecedores", label: "Fornecedores" },
        { href: "/vendas", label: "Vendas" },
        { href: "/vendas/historico", label: "Histórico de Vendas" },
        { href: "/estoque/alertas", label: "Alertas de Estoque" },
        { href: "/auditoria", label: "Auditoria" },
    ];

    return (
        <nav aria-label="Navegação principal" className="border-b border-slate-200 bg-white shadow-sm">
            <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-3 px-3 py-3 sm:px-6 lg:px-8">

                {links.map((link) => {
                    const ativo =
                        link.href === "/"
                            ? pathname === "/"
                            : link.href === "/vendas"
                                ? pathname === "/vendas"
                                : link.href === "/fornecedores"
                                    ? pathname.startsWith("/fornecedores")
                                    : pathname === link.href;

                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            aria-current={ativo ? "page" : undefined}
                            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                                ativo
                                    ? "bg-blue-100 text-blue-700"
                                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                            }`}
                        >
                            {link.label}
                        </Link>
                    );
                })}

                <button
                    type="button"
                    onClick={() => {
                        logout();
                        router.replace("/login");
                    }}
                    className="ml-auto rounded-lg px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                >
                    Sair
                </button>

            </div>
        </nav>
    );
}

