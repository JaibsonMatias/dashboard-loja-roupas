import { test, expect } from "@playwright/test";

async function autenticar(page: import("@playwright/test").Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem("loja_roupas_access_token", "e2e-token");
  });
}

async function simularApiSemDados(page: import("@playwright/test").Page) {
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

test.describe("componentes de autenticação e navegação", () => {
  test("AuthGate redireciona para login quando não existe sessão", async ({ page }) => {
    await page.goto("/produtos");

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole("button", { name: "Entrar" })).toBeVisible();
  });

  test("Navigation apresenta as rotas principais e destaca a página ativa", async ({ page }) => {
    await autenticar(page);
    await simularApiSemDados(page);

    await page.goto("/produtos");

    const navegacao = page.getByRole("navigation");
    await expect(navegacao.getByRole("link", { name: "Dashboard" })).toBeVisible();
    await expect(navegacao.getByRole("link", { name: "Produtos" })).toHaveClass(/bg-blue-100/);
    await expect(navegacao.getByRole("link", { name: "Fornecedores" })).toBeVisible();
    await expect(navegacao.getByRole("link", { name: "Vendas", exact: true })).toBeVisible();
    await expect(navegacao.getByRole("link", { name: "Histórico de Vendas" })).toBeVisible();
    await expect(navegacao.getByRole("link", { name: "Alertas de Estoque" })).toBeVisible();
  });

  test("Navigation encerra a sessão e retorna para login", async ({ page }) => {
    await autenticar(page);
    await simularApiSemDados(page);

    await page.goto("/produtos");
    await page.getByRole("button", { name: "Sair" }).click();

    await expect(page).toHaveURL(/\/login$/);
    await expect
      .poll(() => page.evaluate(() => window.localStorage.getItem("loja_roupas_access_token")))
      .toBeNull();
    await expect(page.getByRole("button", { name: "Entrar" })).toBeVisible();
  });
});
