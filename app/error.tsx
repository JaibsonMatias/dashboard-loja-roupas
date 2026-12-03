"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";

type RouteErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function RouteError({ error, reset }: RouteErrorProps) {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <main
      className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center"
      role="alert"
    >
      <h1 className="text-2xl font-bold text-slate-900">
        Não foi possível carregar esta página
      </h1>
      <p className="max-w-xl text-slate-600">
        Ocorreu um erro inesperado. Tente novamente. Se o problema continuar,
        entre em contato com o suporte.
      </p>
      {error.digest ? (
        <p className="text-xs text-slate-500">
          Código do erro: <span className="font-mono">{error.digest}</span>
        </p>
      ) : null}
      <button
        type="button"
        onClick={() => reset()}
        className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
      >
        Tentar novamente
      </button>
    </main>
  );
}
