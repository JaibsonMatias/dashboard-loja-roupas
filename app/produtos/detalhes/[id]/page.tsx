
"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";

import {
    buscarProduto,
    Produto
} from "@/services/api";

function ConteudoDetalhesProduto() {

    const params = useParams();
    const router = useRouter();

    const id = Number(params.id);

    const [produto, setProduto] = useState<Produto | null>(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [idCarregado, setIdCarregado] = useState<number | null>(null);
    const [tentativaConcluida, setTentativaConcluida] = useState(false);
    const [imagemAmpliada, setImagemAmpliada] = useState(false);
    const [erroImagem, setErroImagem] = useState(false);

    useEffect(() => {

        async function carregarProduto() {
            try {


                const dados = await buscarProduto(id);

                setProduto(dados);
                setIdCarregado(id);

            } catch (error) {
                setErro(
                    error instanceof Error
                        ? error.message
                        : "Não foi possível carregar o produto."
                );
            } finally {
                setCarregando(false);
                setTentativaConcluida(true);
            }
        }

        if (Number.isInteger(id) && id > 0) {
           void  carregarProduto();
        }

    }, [id]);
    if (!Number.isInteger(id) || id <= 0) {
        return (
            <div className="p-8">
                <p className="text-red-600">
                    ID do produto inválido.
                </p>

                <button
                    onClick={() => router.push("/produtos")}
                    className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
                >
                    Voltar para produtos
                </button>
            </div>
        );
    }
    if (idCarregado !== id && !tentativaConcluida) {
        return (
            <div className="p-8 text-center text-gray-500">
                Carregando produto...
            </div>
        );
    }

    if (carregando) {
        return (
            <div className="p-8 text-center text-gray-500">
                Carregando produto...
            </div>
        );
    }

    if (erro || !produto) {
        return (
            <div className="p-8">
                <p className="text-red-600">
                    {erro || "Produto não encontrado."}
                </p>

                <button
                    onClick={() => router.push("/produtos")}
                    className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
                >
                    Voltar para produtos
                </button>
            </div>
        );
    }


    return (
        <main className="min-h-screen bg-gray-50 p-4 sm:p-6">
            <div className="mx-auto max-w-5xl">

                <h1 className="mb-2 text-3xl font-bold text-gray-800">
                    Detalhes do Produto
                </h1>

                <p className="mb-6 text-gray-500">
                    Consulte todas as informações do produto cadastrado.
                </p>

                <div className="rounded-xl bg-white p-4 shadow-sm sm:p-6">

                    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                        <h2 className="text-2xl font-semibold text-gray-800">
                            {produto.nome}
                        </h2>

                        <span className={`rounded-full px-3 py-1 text-sm font-medium ${
                            produto.ativo
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                        }`}>
                        {produto.ativo ? "Ativo" : "Inativo"}
                        </span>
                    </div>
                    <div className="mb-8 flex justify-center">
                        {produto.imagemUrl && !erroImagem ? (
                            <Image
                                src={`http://localhost:8080${produto.imagemUrl}`}
                                alt={produto.nome}
                                width={600}
                                height={600}
                                unoptimized
                                onError={() => setErroImagem(true)}
                                onClick={() => setImagemAmpliada(true)}
                                className="h-64 w-full max-w-md cursor-zoom-in rounded-xl border border-gray-200 bg-white object-contain p-2 shadow-sm"
                            />
                        ) : (
                            <div className="flex h-64 w-full max-w-md items-center justify-center rounded-xl border border-gray-200 bg-gray-100">
                                <div className="text-center text-gray-400">
                                    <span className="text-5xl">📷</span>
                                    <p className="mt-3 text-sm">
                                        Imagem não cadastrada
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>


                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">

                        <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
                            <p className="text-sm text-blue-600">Preço de venda</p>
                            <p className="mt-2 text-2xl font-bold text-blue-800">
                                {Number(produto.preco).toLocaleString("pt-BR", {
                                    style: "currency",
                                    currency: "BRL"
                                })}
                            </p>
                        </div>

                        <div className="rounded-xl border border-purple-100 bg-purple-50 p-5">
                            <p className="text-sm text-purple-600">Preço de custo</p>
                            <p className="mt-2 text-2xl font-bold text-purple-800">
                                {produto.precoCusto != null
                                    ? Number(produto.precoCusto).toLocaleString("pt-BR", {
                                        style: "currency",
                                        currency: "BRL"
                                    })
                                    : "Não informado"}
                            </p>
                        </div>


                        <div className={`rounded-xl border p-5 ${
                            produto.quantidadeEstoque === 0
                                ? "border-red-200 bg-red-50"
                                : produto.quantidadeEstoque <= 5
                                    ? "border-yellow-200 bg-yellow-50"
                                    : "border-green-100 bg-green-50"
                        }`}>
                            <p className="text-sm text-gray-600">
                                Estoque disponível
                            </p>

                            <p className={`mt-2 text-2xl font-bold ${
                                produto.quantidadeEstoque === 0
                                    ? "text-red-700"
                                    : produto.quantidadeEstoque <= 5
                                        ? "text-yellow-700"
                                        : "text-green-800"
                            }`}>
                                {produto.quantidadeEstoque} unidades
                            </p>

                            <p className={`mt-2 text-sm font-semibold ${
                                produto.quantidadeEstoque === 0
                                    ? "text-red-700"
                                    : produto.quantidadeEstoque <= 5
                                        ? "text-yellow-700"
                                        : "text-green-700"
                            }`}>
                                {produto.quantidadeEstoque === 0
                                    ? "Sem estoque"
                                    : produto.quantidadeEstoque <= 5
                                        ? "Estoque baixo"
                                        : "Estoque normal"}
                            </p>
                        </div>


                        <div className="rounded-xl border border-gray-200 bg-white p-5">
                            <p className="text-sm text-gray-500">Código de barras</p>
                            <p className="mt-2 font-semibold text-gray-800">
                                {produto.codigoBarras || "Não informado"}
                            </p>
                        </div>

                        <div className="rounded-xl border border-gray-200 bg-white p-5">
                            <p className="text-sm text-gray-500">Categoria</p>
                            <p className="mt-2 font-semibold text-gray-800">
                                {produto.categoriaRelacionada?.nome ||
                                    produto.categoria ||
                                    "Não informada"}
                            </p>
                        </div>

                        <div className="rounded-xl border border-gray-200 bg-white p-5">
                            <p className="text-sm text-gray-500">Marca</p>
                            <p className="mt-2 font-semibold text-gray-800">
                                {produto.marca?.nome || "Não informada"}
                            </p>
                        </div>

                        <div className="rounded-xl border border-gray-200 bg-white p-5 sm:col-span-2 lg:col-span-3">
                            <p className="text-sm text-gray-500">Descrição</p>
                            <p className="mt-2 text-gray-800">
                                {produto.descricao || "Nenhuma descrição informada"}
                            </p>
                        </div>

                    </div>




                    <div className="mt-8 flex flex-wrap gap-3">

                        <button
                            onClick={() => router.push("/produtos")}
                            className="rounded-lg bg-gray-600 px-5 py-2 text-white hover:bg-gray-700"
                        >
                            Voltar para produtos
                        </button>

                        <button
                            onClick={() => router.push(`/produtos/editar/${produto.id}`)}
                            className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
                        >
                            Editar produto
                        </button>

                    </div>

                </div>
            </div>
            {imagemAmpliada && produto.imagemUrl && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
                    onClick={() => setImagemAmpliada(false)}
                >
                    <button
                        type="button"
                        onClick={() => setImagemAmpliada(false)}
                        className="absolute right-5 top-5 rounded-lg bg-white px-4 py-2 font-semibold text-gray-800 hover:bg-gray-200"
                    >
                        Fechar ✕
                    </button>

                    <Image
                        src={`http://localhost:8080${produto.imagemUrl}`}
                        alt={produto.nome}
                        width={1200}
                        height={900}
                        unoptimized
                        className="max-h-[85vh] max-w-full rounded-xl object-contain"
                        onClick={(event) => event.stopPropagation()}
                    />
                </div>
            )}
        </main>
    );

}
export default function DetalhesProdutoPage() {
    return (
        <Suspense
            fallback={
                <div className="p-8 text-center text-gray-500">
                    Carregando página...
                </div>
            }
        >
            <ConteudoDetalhesProduto />
        </Suspense>
    );
}
