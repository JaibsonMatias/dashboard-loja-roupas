import { test, expect } from "@playwright/test";

const apiOrigin = "http://localhost:8080";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type",
};

const produtosComEstoqueBaixo = [
  { id: 1, nome: "Camiseta Básica", quantidadeEstoque: 2, estoqueMinimo: 5 },
  { id: 2, nome: "Calça Jeans", quantidadeEstoque: 0, estoqueMinimo: 3 },
];

async function prepararPagina(page: import("@playwright/test").Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem("loja_roupas_access_token", "e2e-token");
  });

  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== apiOrigin || route.request().method() !== "OPTIONS") {
      await route.fallback();
      return;
    }

    await route.fulfill({ status: 204, headers: corsHeaders });
  });
}

async function responderEstoque(
  route: import("@playwright/test").Route,
  produtos: typeof produtosComEstoqueBaixo,
) {
  await route.fulfill({
    status: 200,
    headers: corsHeaders,
    contentType: "application/json",
    body: JSON.stringify(produtos),
  });
}

test.describe("alertas de estoque", () => {
  test("apresenta produtos com estoque baixo e sem estoque", async ({ page }) => {
    await prepararPagina(page);
    await page.route(`${apiOrigin}/produtos/estoque-baixo`, (route) =>
      responderEstoque(route, produtosComEstoqueBaixo),
    );

    await page.goto("/estoque/alertas");

    await expect(page.getByRole("heading", { name: "Alertas de Estoque" })).toBeVisible();
    await expect(page.getByText("Camiseta Básica")).toBeVisible();
    await expect(page.getByText("Calça Jeans")).toBeVisible();
    await expect(page.getByText("Estoque baixo", { exact: true })).toBeVisible();
    await expect(page.getByText("Sem estoque", { exact: true })).toBeVisible();
    await expect(page.getByText("Produtos com estoque baixo").locator(".."))
      .toContainText("2");
    await expect(page.getByText("Produtos sem estoque").locator(".."))
      .toContainText("1");
  });

  test("informa quando todos os produtos estão acima do estoque mínimo", async ({ page }) => {
    await prepararPagina(page);
    await page.route(`${apiOrigin}/produtos/estoque-baixo`, (route) =>
      responderEstoque(route, []),
    );

    await page.goto("/estoque/alertas");

    await expect(page.getByText(
      "Todos os produtos ativos estão com estoque acima do mínimo.",
    )).toBeVisible();
    await expect(page.getByText("Produtos com estoque baixo").locator(".."))
      .toContainText("0");
    await expect(page.getByText("Produtos sem estoque").locator(".."))
      .toContainText("0");
  });

  test("permite atualizar os alertas após falha inicial da API", async ({ page }) => {
    await prepararPagina(page);
    let tentativas = 0;

    await page.route(`${apiOrigin}/produtos/estoque-baixo`, async (route) => {
      tentativas += 1;
      if (tentativas === 1) {
        await route.fulfill({
          status: 503,
          headers: corsHeaders,
          contentType: "application/json",
          body: JSON.stringify({ message: "Serviço indisponível" }),
        });
        return;
      }

      await responderEstoque(route, produtosComEstoqueBaixo);
    });

    await page.goto("/estoque/alertas");

    await expect(page.getByText(
      "Não foi possível carregar os alertas de estoque.",
    )).toBeVisible();
    await page.getByRole("button", { name: "Tentar novamente" }).click();

    await expect(page.getByText("Camiseta Básica")).toBeVisible();
    expect(tentativas).toBe(2);
  });

  test("atualiza a lista e os indicadores após uma nova consulta manual", async ({ page }) => {
    await prepararPagina(page);
    let consultas = 0;

    await page.route(`${apiOrigin}/produtos/estoque-baixo`, async (route) => {
      if (route.request().method() === "OPTIONS") {
        await route.fulfill({ status: 204, headers: corsHeaders });
        return;
      }

      consultas += 1;
      const produtos = consultas === 1
        ? [produtosComEstoqueBaixo[0]]
        : produtosComEstoqueBaixo;
      await responderEstoque(route, produtos);
    });

    await page.goto("/estoque/alertas");

    await expect(page.getByText("Camiseta Básica")).toBeVisible();
    await expect(page.getByText("Calça Jeans")).toHaveCount(0);
    await expect(page.getByText("Produtos com estoque baixo").locator(".."))
      .toContainText("1");

    await page.getByRole("button", { name: "Atualizar alertas" }).click();

    await expect(page.getByText("Calça Jeans")).toBeVisible();
    await expect(page.getByText("Produtos com estoque baixo").locator(".."))
      .toContainText("2");
    expect(consultas).toBe(2);
  });
});
