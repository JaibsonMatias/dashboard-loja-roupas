import { test, expect } from "@playwright/test";

async function prepararSessao(page: import("@playwright/test").Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem("loja_roupas_access_token", "e2e-token");
  });

  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== "http://localhost:8080") {
      await route.fallback();
      return;
    }

    if (route.request().method() === "OPTIONS") {
      await route.fulfill({
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
          "Access-Control-Allow-Headers": "Authorization, Content-Type",
        },
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify([]),
    });
  });
}

test.describe("navegação em rotas internas de produtos", () => {
  for (const rota of ["/produtos/novo", "/produtos/editar/1", "/produtos/detalhes/1"]) {
    test(`mantém Produtos como seção ativa em ${rota}`, async ({ page }) => {
      await prepararSessao(page);
      await page.goto(rota);

      const navegacao = page.getByRole("navigation", { name: "Navegação principal" });
      const produtos = navegacao.getByRole("link", { name: "Produtos" });

      await expect(produtos).toHaveAttribute("aria-current", "page");
      await expect(produtos).toHaveClass(/bg-blue-100/);
    });
  }

  test("não marca Vendas como ativa ao navegar pelo histórico", async ({ page }) => {
    await prepararSessao(page);
    await page.goto("/vendas/historico");

    const navegacao = page.getByRole("navigation", { name: "Navegação principal" });
    await expect(navegacao.getByRole("link", { name: "Histórico de Vendas" }))
      .toHaveAttribute("aria-current", "page");
    await expect(navegacao.getByRole("link", { name: "Vendas", exact: true }))
      .not.toHaveAttribute("aria-current", "page");
  });
});
