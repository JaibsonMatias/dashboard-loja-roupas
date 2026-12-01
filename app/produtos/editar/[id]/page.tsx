"use client";

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";

import {
    Produto,
    Categoria,
    Marca,
    buscarProduto,
    atualizarProduto,
    enviarImagemProduto,
    removerImagemProduto,
    listarCategorias,
    listarMarcas,
} from "@/services/api";

function EditarProdutoConteudo() {
    const params = useParams();
    const router = useRouter();
    const id = Number(params.id);

    const [nome, setNome] = useState("");
    const [descricao, setDescricao] = useState("");
    const [codigoBarras, setCodigoBarras] = useState("");
    const [categoriaId, setCategoriaId] = useState("");
    const [marcaId, setMarcaId] = useState("");
    const [precoCusto, setPrecoCusto] = useState("");
    const [preco, setPreco] = useState("");
    const [quantidadeEstoque, setQuantidadeEstoque] = useState("");
    const [ativo, setAtivo] = useState("true");
    const [imagemAtual, setImagemAtual] = useState<string | null>(null);
    const [arquivoImagem, setArquivoImagem] = useState<File | null>(null);
    const [erroImagem, setErroImagem] = useState(false);

    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [marcas, setMarcas] = useState<Marca[]>([]);

    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState("");

    useEffect(() => {
        let ativoComponente = true;

        async function carregarProduto() {
            try {
                const [produto, listaCategorias, listaMarcas] =
                    await Promise.all([
                        buscarProduto(id),
                        listarCategorias(),
                        listarMarcas(),
                    ]);

                if (!ativoComponente) return;

                setNome(produto.nome);
                setDescricao(produto.descricao || "");
                setCodigoBarras(produto.codigoBarras || "");
                setCategoriaId(
                    String(produto.categoriaRelacionada?.id || "")
                );
                setMarcaId(String(produto.marca?.id || ""));
                setPrecoCusto(
                    produto.precoCusto == null
                        ? ""
                        : String(produto.precoCusto)
                );
                setPreco(String(produto.preco));
                setQuantidadeEstoque(String(produto.quantidadeEstoque));
                setAtivo(String(produto.ativo));
                setImagemAtual(produto.imagemUrl || null);

                setCategorias(listaCategorias.filter((item) => item.ativo));
                setMarcas(listaMarcas.filter((item) => item.ativo));
            } catch (error) {
                console.error(error);
                if (ativoComponente) {
                    setErro("Não foi possível carregar os dados do produto.");
                }
            } finally {
                if (ativoComponente) setCarregando(false);
            }
        }

        if (Number.isInteger(id) && id > 0) {
            carregarProduto();
        }

        return () => {
            ativoComponente = false;
        };
    }, [id]);
    async function removerImagem() {
        const confirmar = window.confirm(
            "Tem certeza que deseja remover a imagem deste produto?"
        );

        if (!confirmar) {
            return;
        }

        try {
            await removerImagemProduto(id);

            setImagemAtual(null);
            setArquivoImagem(null);
            setErroImagem(false);

            alert("Imagem removida com sucesso!");

        } catch (error) {
            console.error(error);

            alert(
                error instanceof Error
                    ? error.message
                    : "Erro ao remover imagem."
            );
        }
    }

    async function salvarAlteracoes(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setErro("");

        if (!nome.trim()) {
            setErro("Informe o nome do produto.");
            return;
        }

        if (!categoriaId) {
            setErro("Selecione uma categoria.");
            return;
        }

        if (
            preco.trim() === "" ||
            !Number.isFinite(Number(preco)) ||
            Number(preco) < 0
        ) {
            setErro("Informe um preço de venda válido.");
            return;
        }

        if (
            quantidadeEstoque.trim() === "" ||
            !Number.isInteger(Number(quantidadeEstoque)) ||
            Number(quantidadeEstoque) < 0
        ) {
            setErro("Informe uma quantidade de estoque válida.");
            return;
        }

        if (
            precoCusto.trim() !== "" &&
            (!Number.isFinite(Number(precoCusto)) || Number(precoCusto) < 0)
        ) {
            setErro("Informe um preço de custo válido.");
            return;
        }

        const categoriaSelecionada = categorias.find(
            (item) => item.id === Number(categoriaId)
        );

        const marcaSelecionada = marcaId
            ? marcas.find((item) => item.id === Number(marcaId))
            : null;

        if (!categoriaSelecionada) {
            setErro("A categoria selecionada não foi encontrada.");
            return;
        }

        setSalvando(true);

        try {
            const produtoAtualizado: Omit<Produto, "id"> = {
                fornecedor: undefined,
                nome: nome.trim(),
                descricao: descricao.trim() || null,
                codigoBarras: codigoBarras.trim() || null,
                categoria: categoriaSelecionada.nome,
                categoriaRelacionada: categoriaSelecionada,
                marca: marcaSelecionada ?? null,
                precoCusto: precoCusto.trim() === "" ? null : Number(precoCusto),
                preco: Number(preco),
                quantidadeEstoque: Number(quantidadeEstoque),
                estoqueMinimo: 5,
                ativo: ativo === "true"
            };

            await atualizarProduto(id, produtoAtualizado);

            if (arquivoImagem) {
                await enviarImagemProduto(id, arquivoImagem);
            }

            alert("Produto atualizado com sucesso!");
            router.push("/produtos");
        } catch (error) {
            console.error(error);
            setErro(
                error instanceof Error
                    ? error.message
                    : "Não foi possível atualizar o produto."
            );
        } finally {
            setSalvando(false);
        }
    }
    if (!Number.isInteger(id) || id <= 0) {
        return (
            <main className="min-h-screen bg-gray-100 p-8">
                <div className="mx-auto max-w-5xl rounded-xl bg-white p-8 text-center">
                    <h1 className="text-xl font-bold text-red-600">
                        ID do produto inválido.
                    </h1>

                    <button
                        onClick={() => router.push("/produtos")}
                        className="mt-4 rounded-lg bg-green-700 px-6 py-3 font-semibold text-white hover:bg-green-800"
                    >
                        Voltar para produtos
                    </button>
                </div>
            </main>
        );
    }

    if (carregando) {
        return (
            <main className="min-h-screen bg-gray-100 p-8">
                <div className="mx-auto max-w-5xl rounded-xl bg-white p-8 text-center">
                    Carregando produto...
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-gray-100 p-8">
            <div className="mx-auto max-w-5xl">
                <h1 className="mb-2 text-3xl font-bold text-gray-800">
                    Editar produto
                </h1>

                <p className="mb-8 text-gray-500">
                    Altere os dados do produto e salve as modificações.
                </p>

                {erro && (
                    <div className="mb-6 rounded-lg bg-red-100 p-4 text-red-700">
                        {erro}
                    </div>
                )}

                <form onSubmit={salvarAlteracoes} className="space-y-6">

                    <section className="rounded-xl bg-white p-6 shadow-sm">
                        <h2 className="mb-4 text-lg font-bold text-gray-800">
                            Imagem do produto
                        </h2>

                        <div className="mb-5 flex flex-col items-center">
                            {imagemAtual && !erroImagem ? (
                                <Image
                                    src={`http://localhost:8080${imagemAtual}`}
                                    alt={nome}
                                    width={192}
                                    height={192}
                                    onError={() => setErroImagem(true)}
                                    className="h-48 w-48 rounded-xl border border-gray-200 bg-white object-contain p-2"
                                />
                            ) : (
                                <div className="flex h-48 w-48 items-center justify-center rounded-xl border border-gray-200 bg-gray-100">
                                    <span className="text-4xl text-gray-400">📷</span>
                                </div>
                            )}

                            {imagemAtual && (
                                <button
                                    type="button"
                                    onClick={removerImagem}
                                    className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
                                >
                                    Remover imagem
                                </button>
                            )}
                        </div>

                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Selecionar nova imagem (JPG ou PNG)
                        </label>

                        <input
                            type="file"
                            accept="image/jpeg,image/png"
                            onChange={(e) => {
                                const arquivo = e.target.files?.[0];

                                if (!arquivo) {
                                    setArquivoImagem(null);
                                    return;
                                }

                                if (!["image/jpeg", "image/png"].includes(arquivo.type)) {
                                    setErro("Selecione uma imagem JPG ou PNG.");
                                    e.target.value = "";
                                    setArquivoImagem(null);
                                    return;
                                }

                                if (arquivo.size > 5 * 1024 * 1024) {
                                    setErro("A imagem deve ter no máximo 5 MB.");
                                    e.target.value = "";
                                    setArquivoImagem(null);
                                    return;
                                }

                                setErro("");
                                setArquivoImagem(arquivo);
                            }}
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-700"
                        />

                        {arquivoImagem && (
                            <p className="mt-3 text-sm text-green-700">
                                Nova imagem selecionada: {arquivoImagem.name}
                            </p>
                        )}

                        <p className="mt-2 text-xs text-gray-500">
                            Selecione uma nova imagem somente se desejar substituir a atual.
                            Formatos JPG e PNG, máximo de 5 MB.
                        </p>
                    </section>

                    <section className="rounded-xl bg-white p-6 shadow-sm">
                        <h2 className="mb-5 text-lg font-bold text-gray-800">
                            Informações do produto
                        </h2>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Nome do produto
                                </label>
                                <input
                                    value={nome}
                                    onChange={(e) => setNome(e.target.value)}
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-400"
                                    required
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Código de barras
                                </label>
                                <input
                                    value={codigoBarras}
                                    onChange={(e) => setCodigoBarras(e.target.value)}
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-400"
                                />
                            </div>

                            <div className="md:col-span-2">
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Descrição
                                </label>
                                <textarea
                                    value={descricao}
                                    onChange={(e) => setDescricao(e.target.value)}
                                    rows={3}
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-400"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Categoria
                                </label>
                                <select
                                    value={categoriaId}
                                    onChange={(e) => setCategoriaId(e.target.value)}
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-400"
                                    required
                                >
                                    <option value="">Selecione uma categoria</option>
                                    {categorias.map((categoria) => (
                                        <option key={categoria.id} value={categoria.id}>
                                            {categoria.nome}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Marca
                                </label>
                                <select
                                    value={marcaId}
                                    onChange={(e) => setMarcaId(e.target.value)}
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-400"
                                >
                                    <option value="">Sem marca</option>
                                    {marcas.map((marca) => (
                                        <option key={marca.id} value={marca.id}>
                                            {marca.nome}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </section>

                    <section className="rounded-xl bg-white p-6 shadow-sm">
                        <h2 className="mb-5 text-lg font-bold text-gray-800">
                            Preços e estoque
                        </h2>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-3 text-gray-400">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Preço de custo (R$)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={precoCusto}
                                    onChange={(e) => setPrecoCusto(e.target.value)}
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-400"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Preço de venda (R$)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.01"
                                    value={preco}
                                    onChange={(e) => setPreco(e.target.value)}
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3"
                                    required
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-gray-700">
                                    Quantidade em estoque
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={quantidadeEstoque}
                                    onChange={(e) => setQuantidadeEstoque(e.target.value)}
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3"
                                    required
                                />
                            </div>
                        </div>
                    </section>

                    <section className="rounded-xl bg-white p-6 shadow-sm">
                        <h2 className="mb-4 text-lg font-bold text-gray-800">
                            Status do produto
                        </h2>

                        <select
                            value={ativo}
                            onChange={(e) => setAtivo(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 md:max-w-xs text-gray-400"
                        >
                            <option value="true">Ativo</option>
                            <option value="false">Inativo</option>
                        </select>
                    </section>

                    <div className="flex justify-end gap-3">
                        <button
                            type="button"
                            onClick={() => router.push("/produtos")}
                            className="rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-50"
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            disabled={salvando}
                            className="rounded-lg bg-green-700 px-6 py-3 font-semibold text-white hover:bg-green-800 disabled:opacity-60"
                        >
                            {salvando ? "Salvando..." : "Salvar alterações"}
                        </button>
                    </div>
                </form>
            </div>
        </main>
    );
}
export default function EditarProdutoPage() {
    return (
        <Suspense
            fallback={
                <main className="min-h-screen bg-gray-100 p-8">
                    <div className="mx-auto max-w-5xl rounded-xl bg-white p-8 text-center">
                        Carregando página de edição...
                    </div>
                </main>
            }
        >
            <EditarProdutoConteudo />
        </Suspense>
    );
}
