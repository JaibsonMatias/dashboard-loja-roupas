import { test, expect } from "@playwright/test";

const produtoAtivo = {
  id: 10,
  nome: "Camiseta Básica",
  descricao: "Camiseta de algodão",
  imagemUrl: null,
  preco: 49.9,
  precoCusto: 25,
  quantidadeEstoque: 12,
  estoqueMinimo: 3,
  codigoBarras: "7890000000010",
  categoria: "Camisetas",
  categoriaRelacionada: {
    id: 1,
    nome: "Camisetas",
    ativo: true,
  },
  marca: {
    id: 1,
    nome: "Marca Teste",
    ativo: true,
  },
  fornecedor: null,
  ativo: true,
};

const produtoInativo = {
  ...produtoAtivo,
  id: 11,
  nome: "Camiseta Antiga",
  codigoBarras: "7890000000011",
  ativo: false,
};

const cliente = {
  id: 3,
  nome: "Maria da Silva",
  telefone: "11999999999",
  email: "maria@example.com",
  cpf: "12345678901",
  endereco: "Rua de Teste, 10",
};


const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Authorization, Content-Type",
};

async function responderPreflight(route: import("@playwright/test").Route) {
  if (route.request().method() !== "OPTIONS") return false;
  await route.fulfill({ status: 204, headers: corsHeaders });
  return true;
}

async function autenticar(page: import("@playwright/test").Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem("loja_roupas_access_token", "e2e-token");
  });
}

test.describe("produtos", () => {
  test("pesquisa produtos e filtra por status", async ({ page }) => {
    await autenticar(page);
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin === "http://localhost:8080" && await responderPreflight(route)) return;
      await route.fallback();
    });
    await page.route("http://localhost:8080/produtos**", async (route) => {
      if (await responderPreflight(route)) return;
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify([produtoAtivo, produtoInativo]),
      });
    });

    page.on("console", (message) => {
      if (message.type() === "error") console.log("[browser console]", message.text());
    });
    page.on("pageerror", (error) => console.log("[browser pageerror]", error.stack || error.message));

    await page.goto("/produtos");
    await expect(page.getByText("Camiseta Básica")).toBeVisible();
    await expect(page.getByText("Camiseta Antiga")).toBeVisible();

    const diagnostico = await page.evaluate(() => ({
      url: window.location.href,
      title: document.title,
      inputs: Array.from(document.querySelectorAll("input")).map((input) => ({
        id: input.id,
        testId: input.getAttribute("data-testid"),
        type: input.type,
        placeholder: input.placeholder,
        visible: Boolean(input.getClientRects().length),
        outerHTML: input.outerHTML,
      })),
      searchLabel: Array.from(document.querySelectorAll("label"))
        .filter((label) => label.textContent?.includes("Pesquisar produto"))
        .map((label) => ({ text: label.textContent, htmlFor: label.htmlFor })),
      bodyText: document.body.innerText.slice(0, 2500),
    }));
    console.log("[products page DOM diagnostic]", JSON.stringify(diagnostico));

    const campoPesquisa = page.getByTestId("product-search");
    await expect(campoPesquisa).toBeVisible();
    await campoPesquisa.fill("Antiga");
    await expect(page.getByText("Camiseta Antiga")).toBeVisible();
    await expect(page.getByText("Camiseta Básica")).toHaveCount(0);

    await page.getByLabel("Status").selectOption("Ativos");
    await expect(
      page.getByText("Nenhum produto encontrado com os filtros selecionados."),
    ).toBeVisible();
  });
});

test.describe("vendas", () => {
  test("adiciona produto, calcula total e envia a venda", async ({ page }) => {
    await autenticar(page);

    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin === "http://localhost:8080" && await responderPreflight(route)) return;
      await route.fallback();
    });
    await page.route("http://localhost:8080/clientes**", async (route) => {
      if (await responderPreflight(route)) return;
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify([cliente]),
      });
    });

    await page.route("http://localhost:8080/produtos**", async (route) => {
      if (await responderPreflight(route)) return;
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify([produtoAtivo]),
      });
    });

    let payload: unknown;
    await page.route("http://localhost:8080/vendas**", async (route) => {
      if (await responderPreflight(route)) return;
      if (route.request().method() === "POST") {
        payload = route.request().postDataJSON();
        await route.fulfill({
          status: 201,
          headers: corsHeaders,
          contentType: "application/json",
          body: JSON.stringify({
            id: 42,
            cliente: { id: cliente.id, nome: cliente.nome },
            itens: [],
            dataVenda: "2026-12-03T10:00:00",
            total: 99.8,
            status: "FINALIZADA",
          }),
        });
        return;
      }

      await route.continue();
    });

    page.on("dialog", (dialog) => dialog.accept());
    await page.goto("/vendas");

    await page.locator("select").nth(0).selectOption(String(cliente.id));
    await page.locator("select").nth(1).selectOption(String(produtoAtivo.id));
    await page.getByPlaceholder("Quantidade").fill("2");
    await page.getByRole("button", { name: "Adicionar produto" }).click();

    await expect(page.getByText("Camiseta Básica", { exact: true })).toBeVisible();
    await expect(page.getByText("R$ 99.80", { exact: true }).last()).toBeVisible();

    await page.getByRole("button", { name: "Finalizar venda" }).click();

    await expect.poll(() => payload).toEqual({
      clienteId: cliente.id,
      itens: [{ produtoId: produtoAtivo.id, quantidade: 2 }],
    });
    await expect(page.getByText("Nenhum produto adicionado.")).toBeVisible();
  });

  test("impede adicionar quantidade acima do estoque", async ({ page }) => {
    await autenticar(page);
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin === "http://localhost:8080" && await responderPreflight(route)) return;
      await route.fallback();
    });
    await page.route("http://localhost:8080/clientes**", async (route) => {
      if (await responderPreflight(route)) return;
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify([cliente]),
      });
    });
    await page.route("http://localhost:8080/produtos**", async (route) => {
      if (await responderPreflight(route)) return;
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify([{ ...produtoAtivo, quantidadeEstoque: 2 }]),
      });
    });

    page.on("dialog", (dialog) => dialog.accept());
    await page.goto("/vendas");
    await page.locator("select").nth(1).selectOption(String(produtoAtivo.id));
    await page.getByPlaceholder("Quantidade").fill("3");
    await page.getByRole("button", { name: "Adicionar produto" }).click();

    await expect(page.getByText("Nenhum produto adicionado.")).toBeVisible();
  });
});
