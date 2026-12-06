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

async function responderPreflight(route: import("@playwright/test").Route): Promise<boolean> {
  if (route.request().method() !== "OPTIONS") return false;

  await route.fulfill({
    status: 204,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Authorization, Content-Type",
    },
  });
  return true;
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
    await expect(navegacao.getByRole("link", { name: "Produtos" })).toHaveAttribute("aria-current", "page");
    await expect(navegacao.getByRole("link", { name: "Fornecedores" })).toBeVisible();
    await expect(navegacao.getByRole("link", { name: "Vendas", exact: true })).toBeVisible();
    await expect(navegacao.getByRole("link", { name: "Histórico de Vendas" })).toBeVisible();
    await expect(navegacao.getByRole("link", { name: "Alertas de Estoque" })).toBeVisible();
    await expect(navegacao.getByRole("link", { name: "Auditoria" })).toBeVisible();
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


test.describe("acessibilidade e proteção de rotas", () => {
  for (const rota of ["/vendas/historico", "/fornecedores", "/estoque/alertas"]) {
    test(`redireciona para login ao acessar ${rota} sem sessão`, async ({ page }) => {
      await page.goto(rota);

      await expect(page).toHaveURL(/\/login$/);
      await expect(page.getByRole("button", { name: "Entrar" })).toBeVisible();
    });
  }

  test("identifica a navegação principal e marca a rota atual semanticamente", async ({ page }) => {
    await autenticar(page);
    await simularApiSemDados(page);

    await page.goto("/vendas/historico");

    const navegacao = page.getByRole("navigation", { name: "Navegação principal" });
    await expect(navegacao).toBeVisible();
    await expect(navegacao.getByRole("link", { name: "Histórico de Vendas" }))
      .toHaveAttribute("aria-current", "page");
    await expect(navegacao.getByRole("link", { name: "Vendas", exact: true }))
      .not.toHaveAttribute("aria-current", "page");
  });
});


test("mostra uma página 404 acessível para rotas inexistentes", async ({ page }) => {
  await autenticar(page);
  await simularApiSemDados(page);

  await page.goto("/rota-que-nao-existe");

  await expect(page.getByRole("heading", { name: "Página não encontrada" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Voltar ao dashboard" })).toHaveAttribute("href", "/");
});


test("consulta a trilha de auditoria pela interface administrativa", async ({ page }) => {
  await autenticar(page);
  await simularApiSemDados(page);
  await page.route("http://localhost:8080/auditoria**", async (route) => {

    if (await responderPreflight(route)) return;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({
        content: [{
          id: 1,
          usuario: "admin",
          metodo: "POST",
          recurso: "/produtos",
          statusHttp: 201,
          dataHora: "2026-12-03T12:00:00",
        }],
        number: 0,
        size: 20,
        totalElements: 1,
        totalPages: 1,
        first: true,
        last: true,
      }),
    });
  });

  await page.goto("/auditoria");

  await expect(page.getByRole("heading", { name: "Auditoria de operações" })).toBeVisible();
  await expect(page.getByText("admin")).toBeVisible();
  await expect(page.getByText("/produtos")).toBeVisible();
  await expect(page.getByText("201")).toBeVisible();
});


test.describe("tela administrativa de auditoria", () => {
  async function prepararAcesso(page: import("@playwright/test").Page) {
    await autenticar(page);
    await simularApiSemDados(page);
  }

  function paginaAuditoria(
    registro: {
      id: number;
      usuario: string;
      metodo: string;
      recurso: string;
      statusHttp: number;
      dataHora: string;
    }[],
    number: number,
    totalPages: number,
  ) {
    return {
      content: registro,
      number,
      size: 20,
      totalElements: totalPages * 20,
      totalPages,
      first: number === 0,
      last: number >= totalPages - 1,
    };
  }

  test("navega entre páginas e envia os parâmetros esperados à API", async ({ page }) => {
    await prepararAcesso(page);
    const paginasConsultadas: string[] = [];

    await page.route("http://localhost:8080/auditoria**", async (route) => {


      if (await responderPreflight(route)) return;
      const url = new URL(route.request().url());
      const numero = url.searchParams.get("page") ?? "0";
      paginasConsultadas.push(url.search);

      const registro = numero === "0"
        ? [{ id: 1, usuario: "admin", metodo: "POST", recurso: "/produtos", statusHttp: 201, dataHora: "2026-12-03T12:00:00" }]
        : [{ id: 2, usuario: "gerente", metodo: "PUT", recurso: "/fornecedores/2", statusHttp: 200, dataHora: "2026-12-03T12:30:00" }];

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        headers: { "Access-Control-Allow-Origin": "*" },
        body: JSON.stringify(paginaAuditoria(registro, Number(numero), 2)),
      });
    });

    await page.goto("/auditoria");
    await expect(page.getByText("/produtos")).toBeVisible();
    await expect(page.getByRole("button", { name: "Anterior" })).toBeDisabled();
    await page.getByRole("button", { name: "Próxima" }).click();

    await expect(page.getByText("/fornecedores/2")).toBeVisible();
    await expect(page.getByText("Página 2 de 2")).toBeVisible();
    await expect(page.getByRole("button", { name: "Próxima" })).toBeDisabled();
    expect(paginasConsultadas).toContain("?page=0&size=20");
    expect(paginasConsultadas).toContain("?page=1&size=20");
  });

  test("informa quando não existem operações registradas", async ({ page }) => {
    await prepararAcesso(page);
    await page.route("http://localhost:8080/auditoria**", async (route) => {

      if (await responderPreflight(route)) return;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        headers: { "Access-Control-Allow-Origin": "*" },
        body: JSON.stringify(paginaAuditoria([], 0, 0)),
      });
    });

    await page.goto("/auditoria");

    await expect(page.getByText("Nenhuma operação registrada até o momento.")).toBeVisible();
  });

  test("permite tentar novamente após falha ao consultar a API", async ({ page }) => {
    await prepararAcesso(page);
    let tentativas = 0;

    await page.route("http://localhost:8080/auditoria**", async (route) => {


      if (await responderPreflight(route)) return;
      tentativas += 1;
      if (tentativas === 1) {
        await route.fulfill({
          status: 403,
          contentType: "application/json",
          headers: { "Access-Control-Allow-Origin": "*" },
          body: JSON.stringify({ message: "Forbidden" }),
        });
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        headers: { "Access-Control-Allow-Origin": "*" },
        body: JSON.stringify(paginaAuditoria([
          { id: 3, usuario: "admin", metodo: "PATCH", recurso: "/produtos/3/inativar", statusHttp: 200, dataHora: "2026-12-03T13:00:00" },
        ], 0, 1)),
      });
    });

    await page.goto("/auditoria");

    await expect(page.locator('section[role="alert"]')).toContainText("Você não tem permissão para consultar a auditoria.");
    await page.getByRole("button", { name: "Tentar novamente" }).click();

    await expect(page.getByText("/produtos/3/inativar")).toBeVisible();
    expect(tentativas).toBe(2);
  });
});
