"use client";

import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { getAuthToken } from "@/services/api";

export default function AuthGate({ children }: { children: ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const [verificado, setVerificado] = useState(false);

    useEffect(() => {
        if (pathname === "/login") {
            // O estado confirma a leitura do armazenamento no cliente.
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setVerificado(true);
            return;
        }
        if (!getAuthToken()) {
            router.replace("/login");
            return;
        }
        setVerificado(true);
    }, [pathname, router]);

    if (pathname === "/login") {
        return <>{children}</>;
    }

    if (!verificado) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-slate-50">
                <p className="text-slate-600">Verificando sessão...</p>
            </main>
        );
    }

    return <>{children}</>;
}
