"use client";

import {useEffect, useState} from "react";
import Link from "next/link";


import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";


import {
  buscarRelatorioGerencial,
  buscarFaturamentoDiario,
  buscarRelatorioMovimentacaoEstoque,
  buscarMovimentacoesDiarias,
  buscarProdutosEstoqueBaixo,
  buscarRelatorioEstoque,
  RelatorioGerencial,
  FaturamentoDiario,
  RelatorioMovimentacaoEstoque,
  MovimentacaoEstoqueDiaria,
  ProdutoEstoqueBaixo,
  RelatorioEstoque,
  buscarMovimentacoesMensais,
  MovimentacaoEstoqueMensal,
  buscarMovimentacoesRecentes,
  MovimentacaoEstoqueRecente,
  PaginaMovimentacoesEstoque,
} from "@/services/api";


export default function Home() {
  const [periodo, setPeriodo] = useState("Este mês");
  const [relatorio, setRelatorio] = useState<RelatorioGerencial | null>(null);
  const [relatorioMesAnterior, setRelatorioMesAnterior] =
      useState<RelatorioGerencial | null>(null);
  const [relatorioMesAtual, setRelatorioMesAtual] =
      useState<RelatorioGerencial | null>(null);
  const [faturamentoDiario, setFaturamentoDiario] =
      useState<FaturamentoDiario[]>([]);
  const maiorFaturamento = Math.max(
      0,
      ...faturamentoDiario.map((item) => item.faturamento)
  );
  const diaMaiorFaturamento = faturamentoDiario.find(
      (item) => item.faturamento === maiorFaturamento
  );
  const menorFaturamento = faturamentoDiario.length > 0
      ? Math.min(
          ...faturamentoDiario.map((item) => item.faturamento)
      )
      : 0;

  const mediaDiaria = faturamentoDiario.length > 0
      ? faturamentoDiario.reduce(
      (total, item) => total + item.faturamento,
      0
  ) / faturamentoDiario.length
      : 0;
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const [relatorioEstoque, setRelatorioEstoque] =
      useState<RelatorioEstoque | null>(null);

  const [produtosEstoqueBaixo, setProdutosEstoqueBaixo] =
      useState<ProdutoEstoqueBaixo[]>([]);

  const [relatorioMovimentacoes, setRelatorioMovimentacoes] =
      useState<RelatorioMovimentacaoEstoque | null>(null);

  const [movimentacoesDiarias, setMovimentacoesDiarias] =
      useState<MovimentacaoEstoqueDiaria[]>([]);
  const [movimentacoesMensais, setMovimentacoesMensais] =
      useState<MovimentacaoEstoqueMensal[]>([]);
  const [paginaMovimentacoes, setPaginaMovimentacoes] =
      useState<PaginaMovimentacoesEstoque | null>(null);

  const [carregandoMovimentacoes, setCarregandoMovimentacoes] =
      useState(false);

  const [paginaAtualMovimentacoes, setPaginaAtualMovimentacoes] =
      useState(0);
  const [movimentacoesRecentes, setMovimentacoesRecentes] =
      useState<MovimentacaoEstoqueRecente[]>([]);


  useEffect(() => {
    async function carregarDados() {
      try {
        setCarregando(true);
        setErro("");

        const agora = new Date();

        let dataInicio: Date;
        let dataFim: Date;

        if (periodo === "Este mês") {
          dataInicio = new Date(
              agora.getFullYear(),
              agora.getMonth(),
              1
          );

          dataFim = new Date(
              agora.getFullYear(),
              agora.getMonth() + 1,
              0
          );
        } else if (periodo === "Mês anterior") {
          dataInicio = new Date(
              agora.getFullYear(),
              agora.getMonth() - 1,
              1
          );

          dataFim = new Date(
              agora.getFullYear(),
              agora.getMonth(),
              0
          );
        } else {
          dataInicio = new Date(
              agora.getFullYear(),
              0,
              1
          );

          dataFim = new Date(
              agora.getFullYear(),
              11,
              31
          );
        }

        const formatarData = (
            data: Date,
            horario: string
        ) => {
          const ano = data.getFullYear();
          const mes = String(data.getMonth() + 1).padStart(2, "0");
          const dia = String(data.getDate()).padStart(2, "0");

          return `${ano}-${mes}-${dia}T${horario}`;
        };

        const inicio = formatarData(dataInicio, "00:00:00");
        const fim = formatarData(dataFim, "23:59:59");

        // Datas do mês atual
        const inicioMesAtual = new Date(
            agora.getFullYear(),
            agora.getMonth(),
            1
        );

        const fimMesAtual = new Date(
            agora.getFullYear(),
            agora.getMonth(),
            agora.getDate()
        );

// Datas do mesmo período do mês anterior
        const inicioMesAnterior = new Date(
            agora.getFullYear(),
            agora.getMonth() - 1,
            1
        );

        const ultimoDiaMesAnterior = new Date(
            agora.getFullYear(),
            agora.getMonth(),
            0
        ).getDate();

        const diaFinalComparacao = Math.min(
            agora.getDate(),
            ultimoDiaMesAnterior
        );

        const fimMesAnterior = new Date(
            agora.getFullYear(),
            agora.getMonth() - 1,
            diaFinalComparacao
        );

// Formatação das datas
        const inicioAtual = formatarData(inicioMesAtual, "00:00:00");
        const fimAtual = formatarData(fimMesAtual, "23:59:59");

        const inicioAnterior = formatarData(inicioMesAnterior, "00:00:00");
        const fimAnterior = formatarData(fimMesAnterior, "23:59:59");

// Consultar os relatórios
        const [dados, dadosDiarios, dadosMesAtual, dadosMesAnterior] =
            await Promise.all([
              buscarRelatorioGerencial(inicio, fim),
              buscarFaturamentoDiario(inicio, fim),
              buscarRelatorioGerencial(inicioAtual, fimAtual),
              buscarRelatorioGerencial(inicioAnterior, fimAnterior),
            ]);
        try {
          const [
            dadosEstoque,
            dadosProdutosEstoqueBaixo,
            dadosMovimentacoes,
            dadosMovimentacoesDiarias,
            dadosMovimentacoesMensais,
          ] = await Promise.all([
            buscarRelatorioEstoque(),
            buscarProdutosEstoqueBaixo(),
            buscarRelatorioMovimentacaoEstoque(inicio, fim),
            buscarMovimentacoesDiarias(inicio, fim),
            buscarMovimentacoesMensais(inicio, fim),
          ]);

          setRelatorioEstoque(dadosEstoque);
          setProdutosEstoqueBaixo(dadosProdutosEstoqueBaixo);
          setRelatorioMovimentacoes(dadosMovimentacoes);
          setMovimentacoesDiarias(dadosMovimentacoesDiarias);
          setMovimentacoesMensais(dadosMovimentacoesMensais);

        } catch (erro) {
          console.error("Erro ao carregar dados do estoque:", erro);

          setRelatorioEstoque(null);
          setProdutosEstoqueBaixo([]);
          setRelatorioMovimentacoes(null);
          setMovimentacoesDiarias([]);
          setMovimentacoesMensais([]);
        }

// Atualizar os dados
        setRelatorio(dados);
        setFaturamentoDiario(dadosDiarios);
        setRelatorioMesAtual(dadosMesAtual);
        setRelatorioMesAnterior(dadosMesAnterior);

      } catch (error) {
        console.error(error);
        setErro("Não foi possível carregar os dados da API.");
        setRelatorio(null);
        setFaturamentoDiario([]);
        setRelatorioMesAtual(null);
        setRelatorioMesAnterior(null);
      } finally {
        setCarregando(false);
      }
    }

    void carregarDados();
  }, [periodo]);
  useEffect(() => {
    let ativo = true;

    async function carregarMovimentacoesRecentes() {
      setCarregandoMovimentacoes(true);

      try {
        const dados = await buscarMovimentacoesRecentes(
            paginaAtualMovimentacoes,
            10
        );

        if (!ativo) return;

        setPaginaMovimentacoes(dados);
        setMovimentacoesRecentes(dados.content);

      } catch (erro) {
        console.error(
            "Erro ao carregar movimentações recentes:",
            erro
        );

        if (!ativo) return;

        setPaginaMovimentacoes(null);
        setMovimentacoesRecentes([]);

      } finally {
        if (ativo) {
          setCarregandoMovimentacoes(false);
        }
      }
    }

    void carregarMovimentacoesRecentes();

    return () => {
      ativo = false;
    };
  }, [paginaAtualMovimentacoes]);

  const formatarMoeda = (valor: number) =>
      valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      });
  // Comparativo de faturamento entre os meses
  const faturamentoMesAtual = relatorioMesAtual?.totalVendido ?? 0;

  const faturamentoMesAnterior = relatorioMesAnterior?.totalVendido ?? 0;
// Comparativo da quantidade de vendas
  const vendasMesAtual = relatorioMesAtual?.quantidadeVendas ?? 0;

  const vendasMesAnterior = relatorioMesAnterior?.quantidadeVendas ?? 0;

  const variacaoVendas =
      vendasMesAnterior > 0
          ? ((vendasMesAtual - vendasMesAnterior) / vendasMesAnterior) * 100
          : null;

  const textoVariacaoVendas =
      variacaoVendas === null
          ? "Sem comparação"
          : `${variacaoVendas >= 0 ? "↑ +" : "↓ "}${variacaoVendas.toFixed(2)}%`;

  const corVariacaoVendas =
      variacaoVendas === null
          ? "text-slate-400"
          : variacaoVendas >= 0
              ? "text-green-600"
              : "text-red-600";
  const variacaoPercentual =
      faturamentoMesAnterior > 0
          ? ((faturamentoMesAtual - faturamentoMesAnterior) /
          faturamentoMesAnterior) * 100
          : null;
  const textoVariacao =
      variacaoPercentual === null
          ? "Sem comparação"
          : `${variacaoPercentual >= 0 ? "↑ +" : "↓ "}${variacaoPercentual.toFixed(2)}%`;

  const corVariacao =
      variacaoPercentual === null
          ? "text-slate-400"
          : variacaoPercentual >= 0
              ? "text-green-600"
              : "text-red-600";
  // Comparativo do ticket médio
  const ticketMedioMesAtual = relatorioMesAtual?.ticketMedio ?? 0;
  const ticketMedioMesAnterior = relatorioMesAnterior?.ticketMedio ?? 0;

  const variacaoTicketMedio =
      ticketMedioMesAnterior > 0
          ? ((ticketMedioMesAtual - ticketMedioMesAnterior) /
          ticketMedioMesAnterior) * 100
          : null;

  const textoVariacaoTicketMedio =
      variacaoTicketMedio === null
          ? "Sem comparação"
          : `${variacaoTicketMedio >= 0 ? "↑ +" : "↓ "}${variacaoTicketMedio.toFixed(2)}%`;

  const corVariacaoTicketMedio =
      variacaoTicketMedio === null
          ? "text-slate-400"
          : variacaoTicketMedio >= 0
              ? "text-green-600"
              : "text-red-600";
  const percentualBarra =
      faturamentoMesAnterior > 0
          ? Math.min(
              (faturamentoMesAtual / faturamentoMesAnterior) * 50,
              100
          )
          : 0;
  // Comparativo da quantidade de categorias
  const categoriasMesAtual =
      relatorioMesAtual?.categoriasComMaiorFaturamento?.length ?? 0;

  const categoriasMesAnterior =
      relatorioMesAnterior?.categoriasComMaiorFaturamento?.length ?? 0;

  const variacaoCategorias =
      categoriasMesAnterior > 0
          ? ((categoriasMesAtual - categoriasMesAnterior) /
          categoriasMesAnterior) * 100
          : null;

  const textoVariacaoCategorias =
      variacaoCategorias === null
          ? "Sem comparação"
          : `${variacaoCategorias >= 0 ? "↑ +" : "↓ "}${variacaoCategorias.toFixed(2)}%`;

  const corVariacaoCategorias =
      variacaoCategorias === null
          ? "text-slate-400"
          : variacaoCategorias >= 0
              ? "text-green-600"
              : "text-red-600";

  const indicadores = [
    {
      titulo: "Faturamento",
      valor: formatarMoeda(relatorio?.totalVendido ?? 0),
      descricao: "Total vendido no período",
      variacao: textoVariacao,
      corVariacao: corVariacao,
    },
    {
      titulo: "Vendas realizadas",
      valor: String(relatorio?.quantidadeVendas ?? 0),
      descricao: "Vendas finalizadas",
      variacao: textoVariacaoVendas,
      corVariacao: corVariacaoVendas,
    },
    {
      titulo: "Ticket médio",
      valor: formatarMoeda(relatorio?.ticketMedio ?? 0),
      descricao: "Valor médio por venda",
      variacao: textoVariacaoTicketMedio,
      corVariacao: corVariacaoTicketMedio,
    },
    {
      titulo: "Categorias vendidas",
      valor: String(
          relatorio?.categoriasComMaiorFaturamento?.length ?? 0
      ),
      descricao: "Categorias com faturamento",
      variacao: textoVariacaoCategorias,
      corVariacao: corVariacaoCategorias,
    },
  ];

  return (
      <main className="min-h-screen bg-slate-100 px-3 py-5 sm:px-6 sm:py-8 lg:px-8">
        <div className="mx-auto w-full max-w-7xl">

          <header className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
                Dashboard da Loja
              </h1>

              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Acompanhe vendas, faturamento, estoque e desempenho comercial da loja.
              </p>
            </div>

            <div
                className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100">
                            <span className="text-lg font-bold text-indigo-700">
                              L
                            </span>
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Sistema de Gestão
                </p>

                <p className="text-xs text-slate-500">
                  Loja de Roupas
                </p>
              </div>
            </div>
          </header>
          <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">

            <Link
                href="/produtos"
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Produtos
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Cadastrar, consultar e gerenciar produtos.
                </p>
              </div>

              <span className="rounded-lg bg-indigo-100 px-4 py-3 text-xl">
                📦
              </span>
            </Link>

            <Link
                href="/vendas"
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Nova Venda
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Registrar uma venda e atualizar o estoque.
                </p>
              </div>

              <span className="rounded-lg bg-green-100 px-4 py-3 text-xl">
                🛒
              </span>
            </Link>

          </section>

          <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-800">
                  Filtros do relatório
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Selecione o período para consultar os indicadores.
                </p>
              </div>

              <div className="w-full sm:w-64">
                <label
                    htmlFor="periodo"
                    className="mb-2 block text-sm font-medium text-slate-600"
                >
                  Período
                </label>

                <select
                    id="periodo"
                    value={periodo}
                    onChange={(e) => setPeriodo(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                >
                  <option>Este mês</option>
                  <option>Mês anterior</option>
                  <option>Este ano</option>
                </select>
              </div>
            </div>
          </section>

          {carregando && (
              <p className="mb-4 text-slate-500">
                Carregando dados do sistema...
              </p>
          )}

          {erro && (
              <p className="mb-4 rounded-lg bg-red-100 p-4 text-red-700">
                {erro}
              </p>
          )}

          <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4 lg:gap-6">
            {indicadores.map((item) => (
                <div
                    key={item.titulo}
                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
                >
                  <p className="text-sm font-semibold tracking-wide text-slate-500">
                    {item.titulo}
                  </p>

                  <h3 className="mt-3 wrap-break-word text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
                    {carregando ? "..." : item.valor}
                  </h3>

                  <p className="mt-2 text-xs text-slate-400">
                    {item.descricao}
                  </p>
                  {item.variacao && (
                      <p className={`mt-2 text-sm font-semibold ${item.corVariacao}`}>
                        {item.variacao} em relação ao mês anterior
                      </p>
                  )}
                </div>
            ))}
          </section>
          <section className="mb-6">
            <h2 className="mb-4 text-lg font-semibold text-slate-800">
              Resumo do estoque
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

              <div className="rounded-xl bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Total de produtos
                </p>

                <h3 className="mt-3 text-2xl font-bold text-slate-800">
                  {carregando ? "..." : relatorioEstoque?.totalProdutos ?? 0}
                </h3>
              </div>

              <div className="rounded-xl bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Produtos com estoque baixo
                </p>

                <h3 className="mt-3 text-2xl font-bold text-red-600">
                  {carregando ? "..." : relatorioEstoque?.produtosEstoqueBaixo ?? 0}
                </h3>
              </div>

              <div className="rounded-xl bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Produtos sem preço de custo
                </p>

                <h3 className="mt-3 text-2xl font-bold text-amber-600">
                  {carregando ? "..." : relatorioEstoque?.produtosSemPrecoCusto ?? 0}
                </h3>
              </div>

              <div className="rounded-xl bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-slate-500">
                  Valor total do estoque
                </p>

                <h3 className="mt-3 text-2xl font-bold text-green-600">
                  {carregando
                      ? "..."
                      : formatarMoeda(relatorioEstoque?.valorTotalEstoque ?? 0)}
                </h3>
              </div>

            </div>
          </section>
          <section className="mb-6">
            <h2 className="mb-4 text-lg font-semibold text-slate-800">
              Resumo das movimentações de estoque
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-xl bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Total de entradas</p>
                <p className="mt-2 text-2xl font-bold text-green-600">
                  {carregando ? "..." : relatorioMovimentacoes?.totalEntradas ?? 0}
                </p>
              </div>

              <div className="rounded-xl bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Total de saídas</p>
                <p className="mt-2 text-2xl font-bold text-red-600">
                  {carregando ? "..." : relatorioMovimentacoes?.totalSaidas ?? 0}
                </p>
              </div>

              <div className="rounded-xl bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Total de vendas</p>
                <p className="mt-2 text-2xl font-bold text-blue-600">
                  {carregando ? "..." : relatorioMovimentacoes?.totalVendas ?? 0}
                </p>
              </div>

              <div className="rounded-xl bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">Total de cancelamentos</p>
                <p className="mt-2 text-2xl font-bold text-amber-600">
                  {carregando ? "..." : relatorioMovimentacoes?.totalCancelamentos ?? 0}
                </p>
              </div>
              <div className="rounded-xl bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">
                  Total de movimentações
                </p>

                <p className="mt-2 text-2xl font-bold text-slate-700">
                  {carregando
                      ? "..."
                      : relatorioMovimentacoes?.totalMovimentacoes ?? 0}
                </p>
              </div>

              <div className="rounded-xl bg-white p-5 shadow-sm">
                <p className="text-sm text-slate-500">
                  Saldo líquido do estoque
                </p>

                <p className="mt-2 text-2xl font-bold text-indigo-600">
                  {carregando
                      ? "..."
                      : relatorioMovimentacoes?.saldoLiquidoEstoque ?? 0}
                </p>
              </div>
            </div>
          </section>

          <section
              className="mb-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:shadow-md sm:p-6">
            <h2 className="text-lg font-bold tracking-tight text-slate-800 sm:text-xl">
              Movimentações diárias de estoque
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Entradas, saídas, vendas e cancelamentos por dia.
            </p>

            <div className="mt-7 h-72 sm:h-80 text-slate-500">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={movimentacoesDiarias}>
                  <CartesianGrid strokeDasharray="3 3"/>

                  <XAxis
                      dataKey="data"
                      tickFormatter={(valor) => {
                        const [, mes, dia] = valor.split("-");
                        return `${dia}/${mes}`;
                      }}
                  />

                  <YAxis/>

                  <Tooltip/>

                  <Bar
                      dataKey="totalEntradas"
                      name="Entradas"
                      fill="#16a34a"
                  />

                  <Bar
                      dataKey="totalSaidas"
                      name="Saídas"
                      fill="#dc2626"
                  />

                  <Bar
                      dataKey="totalVendas"
                      name="Vendas"
                      fill="#2563eb"
                  />

                  <Bar
                      dataKey="totalCancelamentos"
                      name="Cancelamentos"
                      fill="#d97706"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
          <section className="mb-6 rounded-xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-800">
              Histórico diário de movimentações
            </h2>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                <tr className="border-b text-slate-500">
                  <th className="px-4 py-3">Data</th>
                  <th className="px-4 py-3">Entradas</th>
                  <th className="px-4 py-3">Saídas</th>
                  <th className="px-4 py-3">Vendas</th>
                  <th className="px-4 py-3">Cancelamentos</th>
                  <th className="px-4 py-3">Saldo líquido</th>
                </tr>
                </thead>

                <tbody>
                {movimentacoesDiarias.map((movimentacao) => (
                    <tr key={movimentacao.data} className="border-b">
                      <td className="px-4 py-3 text-slate-400">
                        {movimentacao.data.split("-").reverse().join("/")}
                      </td>

                      <td className="px-4 py-3 text-green-600">
                        {movimentacao.totalEntradas}
                      </td>

                      <td className="px-4 py-3 text-red-600">
                        {movimentacao.totalSaidas}
                      </td>

                      <td className="px-4 py-3 text-blue-600">
                        {movimentacao.totalVendas}
                      </td>

                      <td className="px-4 py-3 text-amber-600">
                        {movimentacao.totalCancelamentos}
                      </td>

                      <td className="px-4 py-3 font-semibold text-slate-400">
                        {movimentacao.saldoLiquido}
                      </td>
                    </tr>
                ))}

                {!carregando && movimentacoesDiarias.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                        Nenhuma movimentação encontrada no período.
                      </td>
                    </tr>
                )}
                </tbody>
              </table>
            </div>
          </section>
          <section
              className="mb-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:shadow-md sm:p-6">
            <h2 className="text-lg font-bold tracking-tight text-slate-800 sm:text-xl">
              Movimentações mensais de estoque
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Comparativo mensal das movimentações de estoque.
            </p>

            <div className="mt-7 h-72 sm:h-80 text-slate-500">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={movimentacoesMensais}>
                  <CartesianGrid strokeDasharray="3 3"/>

                  <XAxis dataKey="mes"/>

                  <YAxis/>

                  <Tooltip/>

                  <Bar
                      dataKey="totalEntradas"
                      name="Entradas"
                      fill="#16a34a"
                  />

                  <Bar
                      dataKey="totalSaidas"
                      name="Saídas"
                      fill="#dc2626"
                  />

                  <Bar
                      dataKey="totalVendas"
                      name="Vendas"
                      fill="#2563eb"
                  />

                  <Bar
                      dataKey="totalCancelamentos"
                      name="Cancelamentos"
                      fill="#d97706"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
          <section className="mb-6 rounded-xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-800">
              Histórico mensal de movimentações
            </h2>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                <tr className="border-b text-slate-500">
                  <th className="px-4 py-3">Mês</th>
                  <th className="px-4 py-3">Entradas</th>
                  <th className="px-4 py-3">Saídas</th>
                  <th className="px-4 py-3">Vendas</th>
                  <th className="px-4 py-3">Cancelamentos</th>
                  <th className="px-4 py-3">Saldo líquido</th>
                </tr>
                </thead>

                <tbody>
                {movimentacoesMensais.map((movimentacao) => (
                    <tr key={movimentacao.mes} className="border-b">
                      <td className="px-4 py-3 font-medium text-slate-400">
                        {movimentacao.mes}
                      </td>

                      <td className="px-4 py-3 text-green-600">
                        {movimentacao.totalEntradas}
                      </td>

                      <td className="px-4 py-3 text-red-600">
                        {movimentacao.totalSaidas}
                      </td>

                      <td className="px-4 py-3 text-blue-600">
                        {movimentacao.totalVendas}
                      </td>

                      <td className="px-4 py-3 text-amber-600">
                        {movimentacao.totalCancelamentos}
                      </td>

                      <td className="px-4 py-3 font-semibold text-slate-400">
                        {movimentacao.saldoLiquido}
                      </td>
                    </tr>
                ))}

                {!carregando && movimentacoesMensais.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-6 text-center text-slate-500">
                        Nenhuma movimentação encontrada no período.
                      </td>
                    </tr>
                )}
                </tbody>
              </table>
            </div>
          </section>
          <section className="mb-6 rounded-xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-800">
              Movimentações recentes de estoque
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Últimas movimentações registradas no sistema.
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Exibindo {movimentacoesRecentes.length} de{" "}
              {paginaMovimentacoes?.totalElements ?? 0} movimentações registradas.
            </p>
            <button
                type="button"
                onClick={() => {
                  setPaginaAtualMovimentacoes((pagina) => pagina);
                  setCarregandoMovimentacoes(true);

                  buscarMovimentacoesRecentes(paginaAtualMovimentacoes, 10)
                      .then((dados) => {
                        setPaginaMovimentacoes(dados);
                        setMovimentacoesRecentes(dados.content);
                      })
                      .catch((erro) => {
                        console.error("Erro ao atualizar movimentações:", erro);
                      })
                      .finally(() => {
                        setCarregandoMovimentacoes(false);
                      });
                }}
                disabled={carregandoMovimentacoes}
                className="mt-3 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              {carregandoMovimentacoes ? "Atualizando..." : "Atualizar movimentações"}
            </button>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                <tr className="border-b text-slate-600">
                  <th className="px-4 py-3">Data</th>
                  <th className="px-4 py-3">Produto</th>
                  <th className="px-4 py-3">Tipo</th>
                  <th className="px-4 py-3">Quantidade</th>
                  <th className="px-4 py-3">Estoque anterior</th>
                  <th className="px-4 py-3">Estoque posterior</th>
                  <th className="px-4 py-3">Responsável</th>
                  <th className="px-4 py-3">Motivo</th>
                </tr>
                </thead>

                <tbody>
                {movimentacoesRecentes.map((movimentacao) => (
                    <tr key={movimentacao.id} className="border-b">
                      <td className="px-4 py-3 whitespace-nowrap text-slate-400">
                        {`${movimentacao.dataMovimentacao.substring(8, 10)}/${movimentacao.dataMovimentacao.substring(5, 7)}/${movimentacao.dataMovimentacao.substring(0, 4)} ${movimentacao.dataMovimentacao.substring(11, 16)}`}
                      </td>

                      <td className="px-4 py-3 font-medium text-slate-700">
                        {movimentacao.produto?.nome ?? "Produto não identificado"}
                      </td>

                      <td className="px-4 py-3 text-slate-400">
                                       <span
                                           className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                               movimentacao.tipo === "ENTRADA"
                                                   ? "bg-green-100 text-green-700"
                                                   : movimentacao.tipo === "SAIDA"
                                                       ? "bg-red-100 text-red-700"
                                                       : movimentacao.tipo === "VENDA"
                                                           ? "bg-blue-100 text-blue-700"
                                                           : movimentacao.tipo === "CANCELAMENTO"
                                                               ? "bg-amber-100 text-amber-700"
                                                               : "bg-slate-100 text-slate-700"
                                           }`}
                                       >
                                         {movimentacao.tipo}
                                        </span>

                      </td>

                      <td className="px-4 py-3 text-slate-400">
                        {movimentacao.quantidade}
                      </td>

                      <td className="px-4 py-3 text-slate-500">
                        {movimentacao.estoqueAnterior}
                      </td>

                      <td className="px-4 py-3 font-semibold text-slate-800">
                        {movimentacao.estoquePosterior}
                      </td>

                      <td className="px-4 py-3 text-slate-400">
                        {movimentacao.responsavel}
                      </td>

                      <td className="px-4 py-3 text-slate-400">
                        {movimentacao.motivo}
                      </td>
                    </tr>
                ))}

                {!carregandoMovimentacoes &&
                    movimentacoesRecentes.length === 0 && (
                        <tr>
                          <td
                              colSpan={8}
                              className="px-4 py-6 text-center text-slate-600"
                          >
                            Nenhuma movimentação encontrada.
                          </td>
                        </tr>
                    )}

                {carregandoMovimentacoes && (
                    <tr>
                      <td
                          colSpan={8}
                          className="px-4 py-6 text-center text-slate-600"
                      >
                        Carregando movimentações...
                      </td>
                    </tr>
                )}
                </tbody>
              </table>
            </div>
            <div className="mt-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
              <p className="text-sm text-slate-500">
                Página {paginaMovimentacoes
                  ? paginaMovimentacoes.number + 1
                  : 1} de {paginaMovimentacoes?.totalPages ?? 1}
                {" — "}
                Total de registros: {paginaMovimentacoes?.totalElements ?? 0}
              </p>

              <div className="flex gap-2">
                <button
                    type="button"
                    onClick={() =>
                        setPaginaAtualMovimentacoes((pagina) =>
                            Math.max(0, pagina - 1)
                        )
                    }
                    disabled={
                        carregandoMovimentacoes ||
                        !paginaMovimentacoes ||
                        paginaMovimentacoes.first
                    }
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Anterior
                </button>

                <button
                    type="button"
                    onClick={() =>
                        setPaginaAtualMovimentacoes((pagina) => pagina + 1)
                    }
                    disabled={
                        carregandoMovimentacoes ||
                        !paginaMovimentacoes ||
                        paginaMovimentacoes.last
                    }
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Próxima
                </button>
              </div>
            </div>
          </section>
          <section className="mb-6 rounded-xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-800">
              Produtos com estoque baixo
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Produtos que atingiram ou ficaram abaixo do estoque mínimo.
            </p>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                <tr className="border-b text-slate-500">
                  <th className="px-4 py-3">Produto</th>
                  <th className="px-4 py-3">Estoque atual</th>
                  <th className="px-4 py-3">Estoque mínimo</th>
                  <th className="px-4 py-3">Situação</th>
                </tr>
                </thead>

                <tbody>
                {produtosEstoqueBaixo.map((produto) => (
                    <tr key={produto.id} className="border-b">
                      <td className="px-4 py-3 font-medium text-slate-700">
                        {produto.nome}
                      </td>

                      <td className="px-4 py-3 text-slate-600">
                        {produto.quantidadeEstoque}
                      </td>

                      <td className="px-4 py-3 text-slate-600">
                        {produto.estoqueMinimo}
                      </td>

                      <td className="px-4 py-3">
                        <span
                            className={`rounded-full px-3 py-1 text-xs font-medium ${
                            produto.quantidadeEstoque === 0
                            ? "bg-red-100 text-red-700"
                           : "bg-amber-100 text-amber-700"}`}
                        >
                          {produto.quantidadeEstoque === 0
                          ? "Sem estoque"
                          : "Estoque baixo"}
                        </span>
                      </td>
                    </tr>
                ))}

                {!carregando && produtosEstoqueBaixo.length === 0 && (
                    <tr>
                      <td
                          colSpan={4}
                          className="px-4 py-6 text-center text-slate-500"
                      >
                        Nenhum produto com estoque baixo.
                      </td>
                    </tr>
                )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mb-8 grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-6">

            <div
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:shadow-md sm:p-6">
              <h2 className="text-lg font-bold tracking-tight text-slate-800 sm:text-xl">
                Faturamento diário
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Evolução das vendas no período
              </p>
              <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">

                <div
                    className="rounded-xl border border-green-100 bg-green-50 p-4 transition duration-200 hover:shadow-sm">
                  <p className="text-sm font-medium text-gray-600">
                    Maior faturamento
                  </p>
                  <p className="mt-2 text-xl font-bold text-green-700">
                    {formatarMoeda(maiorFaturamento)}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {diaMaiorFaturamento
                        ? new Date(`${diaMaiorFaturamento.data}T00:00:00`).toLocaleDateString("pt-BR")
                        : "Sem registros"}
                  </p>
                </div>

                <div
                    className="rounded-xl border border-red-100 bg-red-50 p-4 transition duration-200 hover:shadow-sm">
                  <p className="text-sm font-medium text-gray-600">
                    Menor faturamento
                  </p>
                  <p className="mt-2 text-xl font-bold text-red-700">
                    {formatarMoeda(menorFaturamento)}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Menor valor diário registrado
                  </p>
                </div>

                <div
                    className="rounded-xl border border-blue-100 bg-blue-50 p-4 transition duration-200 hover:shadow-sm">
                  <p className="text-sm font-medium text-gray-600">
                    Média diária
                  </p>
                  <p className="mt-2 text-xl font-bold text-blue-700">
                    {formatarMoeda(mediaDiaria)}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Média dos dias com vendas
                  </p>
                </div>

              </div>

              <div className="mt-7 h-72 w-full text-slate-500">
                {carregando ? (
                    <div className="flex h-full items-center justify-center text-sm text-slate-400">
                      Carregando gráfico...
                    </div>
                ) : faturamentoDiario.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                          data={faturamentoDiario}
                          margin={{
                            top: 20,
                            right: 20,
                            left: 10,
                            bottom: 5,
                          }}
                      >
                        <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                        />

                        <XAxis
                            dataKey="data"
                            tick={{fontSize: 11}}
                            tickFormatter={(valor) => {
                              const [, mes, dia] = valor.split("-");
                              return `${dia}/${mes}`;
                            }}
                        />

                        <Tooltip
                            labelFormatter={(data) =>
                                new Date(`${data}T00:00:00`).toLocaleDateString("pt-BR")
                            }
                            formatter={(valor) => [
                              formatarMoeda(Number(valor)),
                              "Faturamento",
                            ]}
                        />

                        <Line
                            type="monotone"
                            dataKey="faturamento"
                            stroke="#16a34a"
                            strokeWidth={3}
                            dot={(props) => {
                              const {cx, cy, payload} = props;
                              const maior = payload.faturamento === maiorFaturamento;

                              return (
                                  <circle
                                      cx={cx}
                                      cy={cy}
                                      r={maior ? 7 : 4}
                                      fill={maior ? "#f59e0b" : "#16a34a"}
                                      stroke={maior ? "#f59e0b" : "#16a34a"}
                                      strokeWidth={2}
                                  />
                              );
                            }}
                            activeDot={{r: 8}}
                            name="Faturamento"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex h-full items-center justify-center text-sm text-slate-400">
                      Nenhum faturamento encontrado no período.
                    </div>
                )}
              </div>
            </div>

            <div
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:shadow-md sm:p-6">
              <h2 className="text-lg font-bold tracking-tight text-slate-800 sm:text-xl">
                Categorias mais vendidas
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Faturamento por categoria
              </p>

              <div className="mt-7 h-72 w-full text-slate-500">
                {carregando ? (
                    <div className="flex h-full items-center justify-center text-sm text-slate-400">
                      Carregando gráfico...
                    </div>
                ) : relatorio?.categoriasComMaiorFaturamento &&
                relatorio.categoriasComMaiorFaturamento.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                          data={relatorio.categoriasComMaiorFaturamento}
                          margin={{
                            top: 10,
                            right: 10,
                            left: 10,
                            bottom: 10,
                          }}
                      >
                        <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                        />

                        <XAxis
                            dataKey="categoria"
                            tick={{fontSize: 12}}
                        />

                        <YAxis
                            tickFormatter={(valor) => `R$ ${valor}`}
                            tick={{fontSize: 11}}
                        />

                        <Tooltip
                            formatter={(valor) => [
                              formatarMoeda(Number(valor)),
                              "Faturamento",
                            ]}
                        />

                        <Bar
                            dataKey="valorTotalVendido"
                            fill="#16a34a"
                            radius={[6, 6, 0, 0]}
                            name="Faturamento"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex h-full items-center justify-center text-sm text-slate-400">
                      Nenhuma categoria encontrada no período.
                    </div>
                )}
              </div>
            </div>

          </section>
          <section
              className="mb-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:shadow-md sm:p-6">
            <h2 className="text-lg font-bold tracking-tight text-slate-800 sm:text-xl">
              Comparativo de faturamento
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Mês atual até hoje x mesmo período do mês anterior
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">

              <div
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 transition duration-200 hover:shadow-sm">
                <p className="text-sm text-slate-500">
                  Faturamento do mês atual
                </p>
                <p className="mt-3 wrap-break-word text-2xl font-bold tracking-tight text-slate-800">
                  {formatarMoeda(faturamentoMesAtual)}
                </p>
              </div>

              <div
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 transition duration-200 hover:shadow-sm">
                <p className="text-sm text-slate-500">
                  Faturamento do mês anterior
                </p>
                <p className="mt-3 wrap-break-word text-2xl font-bold tracking-tight text-slate-800">
                  {formatarMoeda(faturamentoMesAnterior)}
                </p>
              </div>

              <div
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 transition duration-200 hover:shadow-sm">
                <p className="text-sm text-slate-500">
                  Variação percentual
                </p>

                <p className={`mt-2 text-2xl font-bold ${
                    variacaoPercentual === null
                        ? "text-slate-500"
                        : variacaoPercentual >= 0
                            ? "text-green-600"
                            : "text-red-600"
                }`}>
                  {variacaoPercentual === null
                      ? "Sem comparação"
                      : `${variacaoPercentual >= 0 ? "↑ +" : "↓ "}${variacaoPercentual.toFixed(2)}%`}
                </p>
                <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                      className={`h-full rounded-full transition-all duration-500 ${
                          variacaoPercentual !== null && variacaoPercentual >= 0
                              ? "bg-green-500"
                              : "bg-red-500"
                      }`}
                      style={{width: `${percentualBarra}%`}}
                  />
                </div>

                <p className="mt-1 text-xs text-slate-400">
                  {variacaoPercentual === null
                      ? "Sem faturamento no período anterior"
                      : variacaoPercentual >= 0
                          ? "Crescimento no faturamento"
                          : "Queda no faturamento"}
                </p>
              </div>

            </div>
          </section>

          <section
              className="mb-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:shadow-md sm:p-6">
            <h2 className="text-lg font-bold tracking-tight text-slate-800 sm:text-xl">
              Quantidade vendida por produto
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Produtos com maior volume de vendas
            </p>

            <div className="mt-7 h-80 w-full text-slate-500">
              {carregando ? (
                  <div className="flex h-full items-center justify-center text-sm text-slate-400">
                    Carregando gráfico...
                  </div>
              ) : relatorio?.produtosMaisVendidos &&
              relatorio.produtosMaisVendidos.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={relatorio.produtosMaisVendidos}
                        margin={{
                          top: 10,
                          right: 20,
                          left: 0,
                          bottom: 10,
                        }}
                    >
                      <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                      />

                      <XAxis
                          dataKey="nomeProduto"
                          tick={{fontSize: 11}}
                          interval={0}
                          angle={-15}
                          textAnchor="end"
                          height={70}
                      />

                      <YAxis
                          allowDecimals={false}
                          tick={{fontSize: 12}}
                      />

                      <Tooltip
                          formatter={(valor) => [
                            `${valor} unidade(s)`,
                            "Quantidade vendida",
                          ]}
                      />

                      <Bar
                          dataKey="quantidadeVendida"
                          fill="#16a34a"
                          radius={[6, 6, 0, 0]}
                          name="Quantidade vendida"
                      />
                    </BarChart>
                  </ResponsiveContainer>
              ) : (
                  <div className="flex h-full items-center justify-center text-sm text-slate-400">
                    Nenhum produto vendido no período.
                  </div>
              )}
            </div>
          </section>

          <section
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:shadow-md sm:p-6">
            <h2 className="text-lg font-bold tracking-tight text-slate-800 sm:text-xl">
              Produtos mais vendidos
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Ranking de desempenho dos produtos
            </p>

            <div className="mt-6 overflow-x-auto rounded-lg border border-slate-100">
              <table className="w-full text-left text-sm">
                <thead
                    className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-3 py-3">Posição</th>
                  <th className="px-3 py-3">Produto</th>
                  <th className="px-3 py-3">Quantidade</th>
                  <th className="px-3 py-3">Faturamento</th>
                  <th className="px-3 py-3">Participação</th>
                </tr>
                </thead>

                <tbody>
                {relatorio?.produtosMaisVendidos.map((produto) => (
                    <tr
                        key={produto.produtoId}
                        className="border-b border-slate-100 transition-colors duration-150 hover:bg-slate-50"
                    >
                      <td className="px-3 py-4 font-semibold text-slate-700">
                        {produto.posicao}º
                      </td>

                      <td className="px-3 py-4 font-medium text-slate-700">
                        {produto.nomeProduto}
                      </td>

                      <td className="px-3 py-4 text-slate-400">
                        {produto.quantidadeVendida}
                      </td>

                      <td className="px-3 py-4 text-slate-400">
                        {formatarMoeda(produto.valorTotalVendido)}
                      </td>

                      <td className="px-3 py-4 text-slate-400">
                        {produto.percentualParticipacao.toFixed(2)}%
                      </td>
                    </tr>
                ))}

                {!carregando &&
                    relatorio?.produtosMaisVendidos.length === 0 && (
                        <tr>
                          <td
                              colSpan={5}
                              className="px-3 py-8 text-center text-slate-400"
                          >
                            Nenhuma venda encontrada no período.
                          </td>
                        </tr>
                    )}
                </tbody>
              </table>
            </div>
          </section>


          <footer
              className="mt-10 border-t border-slate-200 pt-5 pb-3 text-center text-xs font-medium tracking-wide text-slate-400">
            Sistema de Gestão de Loja de Roupas
            <p className="mt-1 text-[11px] font-normal text-slate-400">
              Gestão de vendas, estoque e desempenho comercial.
            </p>
          </footer>

        </div>
      </main>
  );
}
