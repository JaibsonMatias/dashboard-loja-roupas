
"use client";

import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";
import {
    Categoria,
    Marca,
    Fornecedor,
    listarCategorias,
    listarMarcas,
    listarFornecedoresAtivos,
    cadastrarCategoria,
    cadastrarMarca,
    cadastrarProduto,
    enviarImagemProduto,
} from "@/services/api";

export default function NovoProdutoPage() {
    const router = useRouter();
    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [marcas, setMarcas] = useState<Marca[]>([]);
    const [fornecedores, setFornecedores] = useState<Fornecedor[]>([]);
    const [fornecedorId, setFornecedorId] = useState("");
    const [novaCategoria, setNovaCategoria] = useState("");
    const [descricaoNovaCategoria, setDescricaoNovaCategoria] = useState("");
    const [salvandoCategoria, setSalvandoCategoria] = useState(false);
    const [novaMarca, setNovaMarca] = useState("");
    const [descricaoNovaMarca, setDescricaoNovaMarca] = useState("");
    const [salvandoMarca, setSalvandoMarca] = useState(false);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [nome, setNome] = useState("");
    const [descricao, setDescricao] = useState("");
    const [codigoBarras, setCodigoBarras] = useState("");
    const [categoriaId, setCategoriaId] = useState("");
    const [marcaId, setMarcaId] = useState("");
    const [precoCusto, setPrecoCusto] = useState("");
    const [preco, setPreco] = useState("");
    const [quantidadeEstoque, setQuantidadeEstoque] = useState("");
    const [estoqueMinimo, setEstoqueMinimo] = useState(5);
    const [ativo, setAtivo] = useState("true");
    const [salvando, setSalvando] = useState(false);
    const [arquivoImagem, setArquivoImagem] = useState<File | null>(null);

    useEffect(() => {
        let ativo = true;

        async function carregarOpcoes() {
            try {
                const [listaCategorias, listaMarcas, listaFornecedores] = await Promise.all([
                    listarCategorias(),
                    listarMarcas(),
                    listarFornecedoresAtivos(),
                ]);

                if (ativo) {
                    setCategorias(listaCategorias.filter((item) => item.ativo));
                    setMarcas(listaMarcas.filter((item) => item.ativo));
                    setFornecedores(listaFornecedores.filter((item) => item.ativo));
                }
            } catch (error) {
                console.error(error);

                if (ativo) {
                    setErro("Não foi possível carregar categorias, marcas e fornecedores.");
                }
            } finally {
                if (ativo) {
                    setCarregando(false);
                }
            }
        }

        void carregarOpcoes();

        return () => {
            ativo = false;
        };
    }, []);
    async function salvarProduto(
        e: Parameters<NonNullable<import("react").ComponentProps<"form">["onSubmit"]>>[0]
    ) {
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

        if (!preco.trim() || Number(preco) < 0 || !Number.isFinite(Number(preco))) {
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
        const fornecedorSelecionado = fornecedorId
            ? fornecedores.find((item) => item.id === Number(fornecedorId))
            : null;

        if (!categoriaSelecionada) {
            setErro("A categoria selecionada não foi encontrada.");
            return;
        }
        if (
            !Number.isInteger(estoqueMinimo) ||
            estoqueMinimo < 0
        ) {
            setErro("Informe um estoque mínimo válido.");
            return;
        }

        setSalvando(true);

        try {
            const produtoCriado = await cadastrarProduto({
                nome: nome.trim(),
                descricao: descricao.trim() || null,
                codigoBarras: codigoBarras.trim() || null,
                categoria: categoriaSelecionada.nome,
                categoriaRelacionada: categoriaSelecionada,
                marca: marcaSelecionada ?? null,
                fornecedor: fornecedorSelecionado
                    ? { id: fornecedorSelecionado.id } as Fornecedor
                    : null,
                precoCusto: precoCusto.trim() === "" ? null : Number(precoCusto),
                preco: Number(preco),
                quantidadeEstoque: Number(quantidadeEstoque),
                estoqueMinimo: estoqueMinimo,
                ativo: ativo === "true",
            });

            if (arquivoImagem) {
                await enviarImagemProduto(produtoCriado.id, arquivoImagem);
            }

            alert("Produto cadastrado com sucesso!");
            router.push("/produtos");
        } catch (error) {
            console.error(error);
            setErro(
                error instanceof Error
                    ? error.message
                    : "Não foi possível cadastrar o produto."
            );
        } finally {
            setSalvando(false);
        }
    }
    async function salvarNovaCategoria() {
        if (!novaCategoria.trim()) {
            alert("Informe o nome da categoria.");
            return;
        }

        try {
            setSalvandoCategoria(true);

            const categoriaCriada = await cadastrarCategoria({
                nome: novaCategoria.trim(),
                descricao: descricaoNovaCategoria.trim(),
                ativo: true,
            });

            setCategorias((anteriores) => [
                ...anteriores,
                categoriaCriada,
            ]);

            setCategoriaId(String(categoriaCriada.id));

            setNovaCategoria("");
            setDescricaoNovaCategoria("");

            alert("Categoria cadastrada com sucesso!");
        } catch (erro) {
            console.error("Erro ao cadastrar categoria:", erro);
            alert("Não foi possível cadastrar a categoria.");
        } finally {
            setSalvandoCategoria(false);
        }
    }
    async function salvarNovaMarca() {
        if (!novaMarca.trim()) {
            alert("Informe o nome da marca.");
            return;
        }

        try {
            setSalvandoMarca(true);

            const marcaCriada = await cadastrarMarca({
                nome: novaMarca.trim(),
                descricao: descricaoNovaMarca.trim(),
                ativo: true,
            });

            setMarcas((anteriores) => [
                ...anteriores,
                marcaCriada,
            ]);

            setMarcaId(String(marcaCriada.id));

            setNovaMarca("");
            setDescricaoNovaMarca("");

            alert("Marca cadastrada com sucesso!");
        } catch (erro) {
            console.error("Erro ao cadastrar marca:", erro);
            alert("Não foi possível cadastrar a marca.");
        } finally {
            setSalvandoMarca(false);
        }
    }

    return (
        <main className="min-h-screen bg-gray-100 p-8">
            <div className="mx-auto max-w-5xl">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">
                        Cadastrar produto
                    </h1>
                    <p className="mt-2 text-gray-500">
                        Preencha os dados para cadastrar um novo produto.
                    </p>
                </div>

                {erro && (
                    <div className="mb-6 rounded-lg bg-red-100 p-4 text-red-700">
                        {erro}
                    </div>
                )}

                {carregando ? (
                    <div className="rounded-xl bg-white p-8 text-center text-gray-500 shadow-sm">
                        Carregando categorias, marcas e fornecedores...
                    </div>
                ) : (
                    <form onSubmit={salvarProduto} className="space-y-6">
                        <section className="rounded-xl bg-white p-6 shadow-sm">
                            <h2 className="mb-4 text-lg font-bold text-gray-800">
                                Imagem do produto
                            </h2>

                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Selecionar imagem (JPG ou PNG)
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
                                    Imagem selecionada: {arquivoImagem.name}
                                </p>
                            )}

                            <p className="mt-2 text-xs text-gray-500">
                                Formatos permitidos: JPG e PNG. Tamanho máximo: 5 MB.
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
                                        type="text"
                                        value={nome}
                                        onChange={(e) => setNome(e.target.value)}
                                        placeholder="Ex.: Camiseta Básica"
                                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-700"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Código de barras
                                    </label>
                                    <input
                                        type="text"
                                        value={codigoBarras}
                                        onChange={(e) => setCodigoBarras(e.target.value)}
                                        placeholder="Digite o código"
                                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-700"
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
                                        placeholder="Descreva o produto"
                                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-700"
                                    />
                                </div>


                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Categoria
                                    </label>

                                    <select
                                        value={categoriaId}
                                        onChange={(e) => setCategoriaId(e.target.value)}
                                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-700"
                                    >
                                        <option value="">Selecione uma categoria</option>
                                        {categorias.map((categoria) => (
                                            <option key={categoria.id} value={categoria.id}>
                                                {categoria.nome}
                                            </option>
                                        ))}
                                    </select>

                                    <div className="mt-4 rounded-lg border border-dashed border-gray-300 p-4">
                                        <h3 className="mb-3 text-sm font-semibold text-gray-700">
                                            Cadastrar nova categoria
                                        </h3>

                                        <input
                                            type="text"
                                            value={novaCategoria}
                                            onChange={(e) => setNovaCategoria(e.target.value)}
                                            placeholder="Nome da nova categoria"
                                            className="mb-3 w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-700"
                                        />

                                        <textarea
                                            value={descricaoNovaCategoria}
                                            onChange={(e) => setDescricaoNovaCategoria(e.target.value)}
                                            placeholder="Descrição da categoria (opcional)"
                                            rows={2}
                                            className="mb-3 w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-700"
                                        />

                                        <button
                                            type="button"
                                            onClick={salvarNovaCategoria}
                                            disabled={salvandoCategoria}
                                            className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {salvandoCategoria ? "Salvando..." : "Adicionar categoria"}
                                        </button>
                                    </div>
                                </div>



                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Marca (opcional)
                                    </label>

                                    <select
                                        value={marcaId}
                                        onChange={(e) => setMarcaId(e.target.value)}
                                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-700"
                                    >
                                        <option value="">Sem marca</option>

                                        {marcas.map((marca) => (
                                            <option key={marca.id} value={marca.id}>
                                                {marca.nome}
                                            </option>
                                        ))}
                                    </select>

                                    <div className="mt-4 rounded-lg border border-dashed border-gray-300 p-4">
                                        <h3 className="mb-3 text-sm font-semibold text-gray-700">
                                            Cadastrar nova marca
                                        </h3>

                                        <input
                                            type="text"
                                            value={novaMarca}
                                            onChange={(e) => setNovaMarca(e.target.value)}
                                            placeholder="Nome da nova marca"
                                            className="mb-3 w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-700"
                                        />

                                        <textarea
                                            value={descricaoNovaMarca}
                                            onChange={(e) => setDescricaoNovaMarca(e.target.value)}
                                            placeholder="Descrição da marca (opcional)"
                                            rows={2}
                                            className="mb-3 w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-700"
                                        />

                                        <button
                                            type="button"
                                            onClick={salvarNovaMarca}
                                            disabled={salvandoMarca}
                                            className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {salvandoMarca ? "Salvando..." : "Adicionar marca"}
                                        </button>
                                    </div>

                                </div>
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Fornecedor (opcional)
                                    </label>

                                    <select
                                        value={fornecedorId}
                                        onChange={(e) => setFornecedorId(e.target.value)}
                                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-700"
                                    >
                                        <option value="">Sem fornecedor</option>

                                        {fornecedores.map((fornecedor) => (
                                            <option key={fornecedor.id} value={fornecedor.id}>
                                                {fornecedor.nome}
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

                            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Preço de custo (R$)
                                    </label>
                                    <input
                                        value={precoCusto}
                                        onChange={(e) => setPrecoCusto(e.target.value)}
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        placeholder="0,00"
                                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-700"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Preço de venda (R$)
                                    </label>
                                    <input
                                        value={preco}
                                        onChange={(e) => setPreco(e.target.value)}
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        placeholder="0,00"
                                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-700"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Quantidade em estoque
                                    </label>
                                    <input
                                        value={quantidadeEstoque}
                                        onChange={(e) => setQuantidadeEstoque(e.target.value)}
                                        type="number"
                                        min="0"
                                        step="1"
                                        placeholder="0"
                                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-700"
                                    />
                                </div>
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Estoque mínimo
                                    </label>

                                    <input
                                        type="number"
                                        min="0"
                                        value={estoqueMinimo}
                                        onChange={(e) => setEstoqueMinimo(Number(e.target.value))}
                                        className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 outline-none focus:ring-2 focus:ring-green-600"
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

                                className="w-full rounded-lg border border-gray-300 px-4 py-3 md:max-w-xs text-gray-700"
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
                                className="rounded-lg bg-green-700 px-6 py-3 font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {salvando ? "Salvando..." : "Salvar produto"}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </main>
    );
}
