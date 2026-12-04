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

    await page.goto("/produtos");
    await expect(page.getByText("Camiseta Básica")).toBeVisible();
    await expect(page.getByText("Camiseta Antiga")).toBeVisible();

    const campoPesquisa = page.getByTestId("product-search");
    await expect(campoPesquisa).toBeVisible();
    await campoPesquisa.fill("Antiga");
    await expect(page.getByText("Camiseta Antiga")).toBeVisible();
    await expect(page.getByText("Camiseta Básica")).toHaveCount(0);

    await page.getByTestId("product-status-filter").selectOption("Ativos");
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


test.describe("histórico e detalhes de vendas", () => {
  const venda = {
    id: 42,
    cliente: { id: cliente.id, nome: cliente.nome },
    itens: [{ id: 1, nomeProduto: produtoAtivo.nome, quantidade: 2, precoUnitario: 49.9, subtotal: 99.8 }],
    dataVenda: "2026-12-03T10:00:00",
    total: 99.8,
    status: "CANCELADA",
  };

  test("lista vendas e abre os detalhes com os itens correspondentes", async ({ page }) => {
    await autenticar(page);
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin === "http://localhost:8080" && await responderPreflight(route)) return;
      await route.fallback();
    });

    await page.route("http://localhost:8080/vendas", async (route) => {
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify([venda]),
      });
    });
    await page.route("http://localhost:8080/vendas/42", async (route) => {
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify(venda),
      });
    });
    await page.route("http://localhost:8080/vendas/42/itens", async (route) => {
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify(venda.itens),
      });
    });

    await page.goto("/vendas/historico");

    await expect(page.getByRole("heading", { name: "Histórico de Vendas" })).toBeVisible();
    await expect(page.getByText("#42")).toBeVisible();
    await expect(page.getByText("Maria da Silva", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("CANCELADA", { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("row").filter({ hasText: "#42" }).getByRole("cell").nth(4)).toContainText("99,80");

    await page.getByRole("link", { name: "Detalhes" }).click();

    await expect(page).toHaveURL(/\/vendas\/42$/);
    await expect(page.getByRole("heading", { name: "Venda #42" })).toBeVisible();
    await expect(page.getByText("Maria da Silva", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("CANCELADA", { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("heading", { name: "Produtos vendidos" })).toBeVisible();
    await expect(page.getByText("Camiseta Básica", { exact: true })).toBeVisible();
    await expect(page.getByText("R$ 49,90")).toBeVisible();
    await expect(page.locator("main p.text-2xl")).toContainText("99,80");
    await expect(page.getByRole("button", { name: "Voltar ao histórico" })).toBeVisible();
  });

  test("apresenta estado vazio quando ainda não existem vendas", async ({ page }) => {
    await autenticar(page);
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin === "http://localhost:8080" && await responderPreflight(route)) return;
      await route.fallback();
    });
    await page.route("http://localhost:8080/vendas", async (route) => {
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify([]),
      });
    });

    await page.goto("/vendas/historico");

    await expect(page.getByText("Nenhuma venda encontrada.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Nova Venda" })).toHaveAttribute("href", "/vendas");
  });
});
