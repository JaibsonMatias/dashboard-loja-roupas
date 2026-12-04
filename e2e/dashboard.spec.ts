import { test, expect } from "@playwright/test";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type",
};

const relatorioGerencial = {
  totalVendido: 1250,
  quantidadeVendas: 5,
  ticketMedio: 250,
  produtosMaisVendidos: [],
  categoriasComMaiorFaturamento: [],
};

test.describe("dashboard", () => {
  test("carrega indicadores e atualiza os relatórios ao trocar o período", async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem("loja_roupas_access_token", "e2e-token");
    });

    const consultasGerenciais: string[] = [];

    await page.route("http://localhost:8080/**", async (route) => {
      const request = route.request();
      if (request.method() === "OPTIONS") {
        await route.fulfill({ status: 204, headers: corsHeaders });
        return;
      }

      const url = new URL(request.url());
      let body: unknown;

      switch (url.pathname) {
        case "/vendas/relatorio/gerencial":
          consultasGerenciais.push(url.search);
          body = relatorioGerencial;
          break;
        case "/vendas/relatorio/faturamento-diario":
          body = [{ data: "2026-12-03", faturamento: 1250 }];
          break;
        case "/produtos/relatorio-estoque":
          body = {
            totalProdutos: 12,
            produtosEstoqueBaixo: 2,
            produtosSemPrecoCusto: 1,
            valorTotalEstoque: 3500,
          };
          break;
        case "/produtos/estoque-baixo":
          body = [];
          break;
        case "/movimentacoes-estoque/relatorio":
          body = {
            totalEntradas: 10,
            totalSaidas: 5,
            totalVendas: 3,
            totalCancelamentos: 1,
            totalMovimentacoes: 19,
            saldoLiquidoEstoque: 5,
          };
          break;
        case "/movimentacoes-estoque/relatorio/diario":
        case "/movimentacoes-estoque/relatorio/mensal":
          body = [];
          break;
        case "/movimentacoes-estoque/paginado":
          body = {
            content: [],
            totalElements: 0,
            totalPages: 0,
            size: 10,
            number: 0,
            first: true,
            last: true,
            empty: true,
          };
          break;
        default:
          await route.fulfill({
            status: 404,
            headers: corsHeaders,
            contentType: "application/json",
            body: JSON.stringify({ message: "Endpoint não mapeado no teste." }),
          });
          return;
      }

      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify(body),
      });
    });

    await page.goto("/");

    await expect(page.getByRole("heading", { name: "Dashboard da Loja" })).toBeVisible();
    await expect(page.getByRole("heading", { name: /1.250,00/ }).first()).toBeVisible();
    await expect(page.getByText("Vendas realizadas", { exact: true })).toBeVisible();
    await expect(page.getByText("Total de produtos", { exact: true })).toBeVisible();
    await expect(page.getByText("12", { exact: true })).toBeVisible();
    await expect.poll(() => consultasGerenciais.length).toBeGreaterThanOrEqual(3);

    const consultasAntesDaTroca = consultasGerenciais.length;
    await page.getByLabel("Período").selectOption("Mês anterior");

    await expect(page.getByLabel("Período")).toHaveValue("Mês anterior");
    await expect.poll(() =>
      consultasGerenciais
        .slice(consultasAntesDaTroca)
        .some((consulta) => {
          const parametros = new URLSearchParams(consulta);
          const dataInicio = parametros.get("dataInicio") ?? "";
          const dataFim = parametros.get("dataFim") ?? "";

          return (
            /-01T00:00:00$/.test(dataInicio) &&
            /T23:59:59$/.test(dataFim) &&
            dataInicio.slice(0, 7) === dataFim.slice(0, 7)
          );
        })
    ).toBe(true);
    await expect(page.getByRole("heading", { name: /1.250,00/ }).first()).toBeVisible();
  });
});
