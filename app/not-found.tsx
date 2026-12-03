import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">
        Erro 404
      </p>
      <h1 className="text-2xl font-bold text-slate-900">
        Página não encontrada
      </h1>
      <p className="max-w-xl text-slate-600">
        O endereço acessado não existe ou foi alterado.
      </p>
      <Link
        href="/"
        className="rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
      >
        Voltar ao dashboard
      </Link>
    </main>
  );
}
