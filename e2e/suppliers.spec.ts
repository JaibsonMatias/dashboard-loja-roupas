import { test, expect } from "@playwright/test";

const fornecedorAtivo = {
  id: 7,
  nome: "Distribuidora Fashion",
  cnpj: "12345678000199",
  telefone: "11999990000",
  email: "contato@fashion.example",
  endereco: "Rua das Flores, 100",
  cidade: "São Paulo",
  estado: "SP",
  ativo: true,
};

const fornecedorInativo = {
  ...fornecedorAtivo,
  id: 8,
  nome: "Fornecedor Inativo",
  cnpj: "98765432000199",
  email: "inativo@example.com",
  ativo: false,
};

const apiOrigin = "http://localhost:8080";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type",
};

async function autenticar(page: import("@playwright/test").Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem("loja_roupas_access_token", "e2e-token");
  });
}

async function prepararApi(page: import("@playwright/test").Page) {
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== apiOrigin || route.request().method() !== "OPTIONS") {
      await route.fallback();
      return;
    }

    await route.fulfill({ status: 204, headers: corsHeaders });
  });
}

test.describe("gestão de fornecedores", () => {
  test("pesquisa fornecedores e filtra pelo status", async ({ page }) => {
    await autenticar(page);
    await prepararApi(page);

    await page.route(`${apiOrigin}/fornecedores`, async (route) => {
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify([fornecedorAtivo, fornecedorInativo]),
      });
    });

    await page.goto("/fornecedores");
    await expect(page.getByText("Distribuidora Fashion")).toBeVisible();
    await expect(page.getByText("Fornecedor Inativo")).toBeVisible();

    await page.getByPlaceholder("Nome, CNPJ ou e-mail...").fill("Fashion");
    await expect(page.getByText("Distribuidora Fashion")).toBeVisible();
    await expect(page.getByText("Fornecedor Inativo")).toHaveCount(0);

    await page.getByPlaceholder("Nome, CNPJ ou e-mail...").fill("");
    await page.locator("select").nth(0).selectOption("Inativos");
    await expect(page.getByText("Fornecedor Inativo")).toBeVisible();
    await expect(page.getByText("Distribuidora Fashion")).toHaveCount(0);
  });

  test("inativa e reativa um fornecedor pela lista", async ({ page }) => {
    await autenticar(page);
    await prepararApi(page);
    let ativo = true;

    await page.route(`${apiOrigin}/fornecedores`, async (route) => {
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify([{ ...fornecedorAtivo, ativo }]),
      });
    });

    await page.route(`${apiOrigin}/fornecedores/7/inativar`, async (route) => {
      ativo = false;
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify({ ...fornecedorAtivo, ativo: false }),
      });
    });

    await page.route(`${apiOrigin}/fornecedores/7/reativar`, async (route) => {
      ativo = true;
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify({ ...fornecedorAtivo, ativo: true }),
      });
    });

    page.on("dialog", (dialog) => dialog.accept());
    await page.goto("/fornecedores");

    await page.getByRole("button", { name: "Inativar" }).click();
    await expect(page.getByText("Inativo", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Reativar" }).click();
    await expect(page.getByText("Ativo", { exact: true })).toBeVisible();
  });

  test("cadastra fornecedor e retorna à listagem", async ({ page }) => {
    await autenticar(page);
    await prepararApi(page);

    let payload: Record<string, unknown> | undefined;
    await page.route(`${apiOrigin}/fornecedores`, async (route) => {
      if (route.request().method() === "POST") {
        payload = route.request().postDataJSON() as Record<string, unknown>;
        await route.fulfill({
          status: 201,
          headers: corsHeaders,
          contentType: "application/json",
          body: JSON.stringify({ ...fornecedorAtivo, nome: "Novo Fornecedor E2E" }),
        });
        return;
      }

      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify([{ ...fornecedorAtivo, nome: "Novo Fornecedor E2E" }]),
      });
    });

    await page.goto("/fornecedores/novo");
    await page.getByPlaceholder("Nome do fornecedor").fill("  Novo Fornecedor E2E  ");
    await page.getByPlaceholder("fornecedor@email.com").fill("compras@novo.example");
    await page.getByPlaceholder("SP").fill("sp");
    await page.getByRole("button", { name: "Cadastrar fornecedor" }).click();

    await expect(page).toHaveURL(/\/fornecedores$/);
    await expect(page.getByText("Novo Fornecedor E2E")).toBeVisible();
    expect(payload).toEqual({
      nome: "Novo Fornecedor E2E",
      cnpj: "",
      telefone: "",
      email: "compras@novo.example",
      endereco: "",
      cidade: "",
      estado: "SP",
    });
  });

  test("exibe recuperação quando a API de fornecedores falha", async ({ page }) => {
    await autenticar(page);
    await prepararApi(page);
    let tentativas = 0;

    await page.route(`${apiOrigin}/fornecedores`, async (route) => {
      tentativas += 1;
      if (tentativas === 1) {
        await route.fulfill({ status: 503, headers: corsHeaders, body: "Indisponível" });
        return;
      }

      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify([fornecedorAtivo]),
      });
    });

    await page.goto("/fornecedores");
    await expect(page.getByText(/Não foi possível carregar os fornecedores/)).toBeVisible();
    await page.getByRole("button", { name: "Tentar novamente" }).click();
    await expect(page.getByText("Distribuidora Fashion")).toBeVisible();
    expect(tentativas).toBe(2);
  });

  test("consulta os dados completos de um fornecedor", async ({ page }) => {
    await autenticar(page);
    await prepararApi(page);

    await page.route(`${apiOrigin}/fornecedores/7`, async (route) => {
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify(fornecedorAtivo),
      });
    });

    await page.goto("/fornecedores/detalhes/7");

    await expect(page.getByRole("heading", { name: "Detalhes do Fornecedor" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Informações cadastrais" })).toBeVisible();
    await expect(page.getByText("Distribuidora Fashion", { exact: true })).toBeVisible();
    await expect(page.getByText("12345678000199", { exact: true })).toBeVisible();
    await expect(page.getByText("11999990000", { exact: true })).toBeVisible();
    await expect(page.getByText("contato@fashion.example", { exact: true })).toBeVisible();
    await expect(page.getByText("Rua das Flores, 100", { exact: true })).toBeVisible();
    await expect(page.getByText("São Paulo", { exact: true })).toBeVisible();
    await expect(page.getByText("SP", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Editar fornecedor" })).toHaveAttribute("href", "/fornecedores/editar/7");
  });

  test("carrega e salva alterações cadastrais do fornecedor", async ({ page }) => {
    await autenticar(page);
    await prepararApi(page);

    let payload: Record<string, unknown> | undefined;
    await page.route(`${apiOrigin}/fornecedores/7`, async (route) => {
      if (route.request().method() === "PUT") {
        payload = route.request().postDataJSON() as Record<string, unknown>;
        await route.fulfill({
          status: 200,
          headers: corsHeaders,
          contentType: "application/json",
          body: JSON.stringify({ ...fornecedorAtivo, ...payload }),
        });
        return;
      }

      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify(fornecedorAtivo),
      });
    });

    await page.route(`${apiOrigin}/fornecedores`, async (route) => {
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify([{ ...fornecedorAtivo, nome: "Distribuidora Atualizada" }]),
      });
    });

    await page.goto("/fornecedores/editar/7");
    await expect(page.getByRole("heading", { name: "Editar Fornecedor" })).toBeVisible();
    const camposTexto = page.locator("form input[type='text']");
    await camposTexto.nth(0).fill("  Distribuidora Atualizada  ");
    await camposTexto.nth(1).fill("  11222333000144  ");
    await page.locator("form input[type='email']").fill("  compras@atualizada.example  ");
    await page.getByRole("button", { name: "Salvar alterações" }).click();

    await expect.poll(() => payload).toEqual({
      nome: "Distribuidora Atualizada",
      cnpj: "11222333000144",
      telefone: "11999990000",
      email: "compras@atualizada.example",
      endereco: "Rua das Flores, 100",
      cidade: "São Paulo",
      estado: "SP",
    });
    await expect(page).toHaveURL(/\/fornecedores$/);
  });

});
