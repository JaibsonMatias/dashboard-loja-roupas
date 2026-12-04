"use client";

import {useCallback, useEffect, useState} from "react";

import {
    listarClientes,
    listarProdutos,
    cadastrarVenda,
    Cliente,
    Produto,
    ItemVendaRequest,
} from "@/services/api";

export default function VendasPage() {

    const [clientes, setClientes] = useState<Cliente[]>([]);
    const [produtos, setProdutos] = useState<Produto[]>([]);

    const [clienteId, setClienteId] = useState("");
    const [produtoId, setProdutoId] = useState("");
    const [quantidade, setQuantidade] = useState("1");

    const [itens, setItens] = useState<ItemVendaRequest[]>([]);

    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);
    const [erroCarregamento, setErroCarregamento] = useState("");

    const carregarDados = useCallback(async () => {
        try {
            const [listaClientes, listaProdutos] = await Promise.all([
                listarClientes(),
                listarProdutos(),
            ]);

            setErroCarregamento("");
            setClientes(listaClientes);
            const produtosDisponiveis = listaProdutos.filter(
                produto =>
                    produto.ativo &&
                    produto.quantidadeEstoque > 0
            );

            setProdutos(produtosDisponiveis);

            // Verifica se veio um produto selecionado pela página de Produtos
            const parametros = new URLSearchParams(window.location.search);
            const produtoIdUrl = Number(parametros.get("produtoId"));

            if (
                produtoIdUrl &&
                produtosDisponiveis.some(produto => produto.id === produtoIdUrl)
            ) {
                setProdutoId(String(produtoIdUrl));
            }
        } catch (error) {
            console.error(error);
            setErroCarregamento("Não foi possível carregar clientes e produtos. Verifique a conexão e tente novamente.");
        } finally {
            setCarregando(false);
        }
    }, []);

    useEffect(() => {
        let ativo = true;

        Promise.all([listarClientes(), listarProdutos()])
            .then(([listaClientes, listaProdutos]) => {
                if (!ativo) return;

                setErroCarregamento("");
                setClientes(listaClientes);

                const produtosDisponiveis = listaProdutos.filter(
                    produto => produto.ativo && produto.quantidadeEstoque > 0
                );
                setProdutos(produtosDisponiveis);

                const parametros = new URLSearchParams(window.location.search);
                const produtoIdUrl = Number(parametros.get("produtoId"));

                if (
                    produtoIdUrl &&
                    produtosDisponiveis.some(produto => produto.id === produtoIdUrl)
                ) {
                    setProdutoId(String(produtoIdUrl));
                }
            })
            .catch(error => {
                if (!ativo) return;
                console.error(error);
                setErroCarregamento("Não foi possível carregar clientes e produtos. Verifique a conexão e tente novamente.");
            })
            .finally(() => {
                if (ativo) setCarregando(false);
            });

        return () => {
            ativo = false;
        };
    }, []);

    const adicionarProduto = () => {

        const id = Number(produtoId);
        const qtd = Number(quantidade);

        const produto = produtos.find(item => item.id === id);

        if (!produto) {
            alert("Selecione um produto.");
            return;
        }

        if (!Number.isInteger(qtd) || qtd <= 0) {
            alert("Informe uma quantidade válida.");
            return;
        }

        const itemExistente = itens.find(
            item => item.produtoId === id
        );

        const quantidadeTotal = itemExistente
            ? itemExistente.quantidade + qtd
            : qtd;

        if (quantidadeTotal > produto.quantidadeEstoque) {
            alert("Quantidade maior que o estoque disponível.");
            return;
        }

        if (itemExistente) {
            setItens(itens.map(item =>
                item.produtoId === id
                    ? {...item, quantidade: quantidadeTotal}
                    : item
            ));
        } else {
            setItens([
                ...itens,
                {
                    produtoId: id,
                    quantidade: qtd,
                },
            ]);
        }

        setProdutoId("");
        setQuantidade("1");
    };

    const removerProduto = (id: number) => {
        setItens(itens.filter(item => item.produtoId !== id));
    };

    const totalVenda = itens.reduce((total, item) => {
        const produto = produtos.find(
            produto => produto.id === item.produtoId
        );

        return total + (
            produto ? produto.preco * item.quantidade : 0
        );
    }, 0);

    const finalizarVenda = async () => {

        if (!clienteId) {
            alert("Selecione um cliente.");
            return;
        }

        if (itens.length === 0) {
            alert("Adicione pelo menos um produto.");
            return;
        }

        try {
            setSalvando(true);

            const venda = await cadastrarVenda({
                clienteId: Number(clienteId),
                itens,
            });

            alert(
                `Venda #${venda.id} realizada com sucesso!`
            );

            setClienteId("");
            setItens([]);

            const listaProdutos = await listarProdutos();

            setProdutos(
                listaProdutos.filter(
                    produto =>
                        produto.ativo &&
                        produto.quantidadeEstoque > 0
                )
            );

        } catch (error) {
            console.error(error);

            alert(
                error instanceof Error
                    ? error.message
                    : "Erro ao realizar venda."
            );

        } finally {
            setSalvando(false);
        }
    };

    if (carregando) {
        return (
            <div className="p-8 text-center" role="status">
                Carregando dados...
            </div>
        );
    }

    if (erroCarregamento) {
        return (
            <main className="min-h-screen bg-gray-50 p-4 md:p-8">
                <section className="mx-auto max-w-2xl rounded-xl bg-white p-6 text-center shadow-sm" role="alert">
                    <h1 className="mb-2 text-xl font-semibold text-gray-800">Não foi possível preparar a venda</h1>
                    <p className="mb-5 text-gray-600">{erroCarregamento}</p>
                    <button
                        type="button"
                        onClick={() => {
                            setCarregando(true);
                            void carregarDados();
                        }}
                        className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700"
                    >
                        Tentar novamente
                    </button>
                </section>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-gray-50 p-4 md:p-8">

            <div className="mx-auto max-w-6xl">

                <h1 className="mb-2 text-3xl font-bold text-gray-800">
                    Nova Venda
                </h1>

                <p className="mb-8 text-gray-500">
                    Selecione o cliente e adicione os produtos da venda.
                </p>

                <div className="mb-6 rounded-xl bg-white p-6 shadow-sm">

                    <h2 className="mb-4 text-lg font-semibold text-gray-800">
                        Dados do cliente
                    </h2>

                    <select
                        value={clienteId}
                        onChange={e => setClienteId(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 p-3 text-gray-500"
                    >
                        <option value="">Selecione um cliente</option>

                        {clientes.map(cliente => (
                            <option key={cliente.id} value={cliente.id}>
                                {cliente.nome}
                            </option>
                        ))}
                    </select>

                </div>

                <div className="mb-6 rounded-xl bg-white p-6 shadow-sm">

                    <h2 className="mb-4 text-lg font-semibold text-gray-800">
                        Adicionar produtos
                    </h2>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                        <select
                            value={produtoId}
                            onChange={e => setProdutoId(e.target.value)}
                            className="rounded-lg border border-gray-300 p-3 md:col-span-2 text-gray-500"
                        >
                            <option value="">Selecione um produto</option>

                            {produtos.map(produto => (
                                <option key={produto.id} value={produto.id}>
                                    {produto.nome} - R$ {produto.preco.toFixed(2)} -
                                    Estoque: {produto.quantidadeEstoque}
                                </option>
                            ))}
                        </select>

                        <input
                            type="number"
                            min="1"
                            value={quantidade}
                            onChange={e => setQuantidade(e.target.value)}
                            className="rounded-lg border border-gray-300 p-3 text-gray-500"
                            placeholder="Quantidade"
                        />

                    </div>

                    <button
                        type="button"
                        onClick={adicionarProduto}
                        className="mt-4 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700"
                    >
                        Adicionar produto
                    </button>

                </div>

                <div className="rounded-xl bg-white p-6 shadow-sm">

                    <h2 className="mb-4 text-lg font-semibold text-gray-800">
                        Produtos da venda
                    </h2>

                    {itens.length === 0 ? (

                        <p className="py-6 text-center text-gray-500">
                            Nenhum produto adicionado.
                        </p>

                    ) : (

                        <div className="overflow-x-auto">

                            <table className="w-full text-left">

                                <thead>
                                <tr className="border-b text-gray-500">
                                    <th className="p-3">Produto</th>
                                    <th className="p-3">Preço</th>
                                    <th className="p-3">Quantidade</th>
                                    <th className="p-3">Subtotal</th>
                                    <th className="p-3">Ação</th>
                                </tr>
                                </thead>

                                <tbody>

                                {itens.map(item => {

                                    const produto = produtos.find(
                                        p => p.id === item.produtoId
                                    );

                                    if (!produto) return null;

                                    return (
                                        <tr
                                            key={item.produtoId}
                                            className="border-b"
                                        >
                                            <td className="p-3 text-gray-500">
                                                {produto.nome}
                                            </td>

                                            <td className="p-3 text-gray-500">
                                                R$ {produto.preco.toFixed(2)}
                                            </td>

                                            <td className="p-3 text-gray-500">
                                                {item.quantidade}
                                            </td>

                                            <td className="p-3 text-gray-500">
                                                R$ {(produto.preco * item.quantidade).toFixed(2)}
                                            </td>

                                            <td className="p-3 text-gray-500">
                                                <button
                                                    type="button"
                                                    onClick={() => removerProduto(item.produtoId)}
                                                    className="font-medium text-red-600 hover:text-red-800"
                                                >
                                                    Remover
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}

                                </tbody>

                            </table>

                        </div>
                    )}

                    <div className="mt-6 flex flex-col items-end">

                        <p className="text-sm text-gray-500">
                            Total da venda
                        </p>

                        <p className="text-3xl font-bold text-gray-800">
                            R$ {totalVenda.toFixed(2)}
                        </p>

                        <button
                            type="button"
                            onClick={finalizarVenda}
                            disabled={salvando || itens.length === 0 || !clienteId}
                            className="mt-5 rounded-lg bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {salvando ? "Finalizando..." : "Finalizar venda"}
                        </button>

                    </div>

                </div>

            </div>

        </main>
    );
}