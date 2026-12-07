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

  test("navega entre páginas da listagem de produtos", async ({ page }) => {
    await autenticar(page);
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin === "http://localhost:8080" && await responderPreflight(route)) return;
      await route.fallback();
    });

    const produtos = Array.from({ length: 6 }, (_, indice) => ({
      ...produtoAtivo,
      id: indice + 1,
      nome: `Produto ${indice + 1}`,
      codigoBarras: `789000000000${indice + 1}`,
    }));

    await page.route("http://localhost:8080/produtos**", async (route) => {
      if (await responderPreflight(route)) return;
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify(produtos),
      });
    });

    await page.goto("/produtos");
    await expect(page.getByText("Produto 1", { exact: true })).toBeVisible();
    await page.locator("select").last().selectOption("5");

    const linhas = page.locator("tbody tr");
    await expect(linhas).toHaveCount(5);
    await expect(page.getByText("Página 1 de 2")).toBeVisible();
    await expect(page.getByText("Produto 1", { exact: true })).toBeVisible();
    await expect(page.getByText("Produto 5", { exact: true })).toBeVisible();
    await expect(page.getByText("Produto 6", { exact: true })).toHaveCount(0);

    await page.getByRole("button", { name: "Próxima" }).click();
    await expect(linhas).toHaveCount(1);
    await expect(page.getByText("Página 2 de 2")).toBeVisible();
    await expect(page.getByText("Produto 6", { exact: true })).toBeVisible();
    await expect(page.getByText("Produto 1", { exact: true })).toHaveCount(0);

    await page.getByRole("button", { name: "Anterior" }).click();
    await expect(linhas).toHaveCount(5);
    await expect(page.getByText("Página 1 de 2")).toBeVisible();
  });

  test("atualiza manualmente os dados da listagem", async ({ page }) => {
    await autenticar(page);
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin === "http://localhost:8080" && await responderPreflight(route)) return;
      await route.fallback();
    });

    let consultas = 0;
    await page.route("http://localhost:8080/produtos**", async (route) => {
      if (await responderPreflight(route)) return;
      consultas += 1;
      const dados = consultas === 1
        ? [produtoAtivo]
        : [
            produtoAtivo,
            {
              ...produtoAtivo,
              id: 12,
              nome: "Calça Jeans Atualizada",
              codigoBarras: "7890000000012",
            },
          ];

      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify(dados),
      });
    });

    await page.goto("/produtos");
    await expect(page.getByText("Camiseta Básica")).toBeVisible();
    await expect(page.getByText("Calça Jeans Atualizada", { exact: true })).toHaveCount(0);
    await expect.poll(() => consultas).toBe(1);

    await page.getByRole("button", { name: "Atualizar lista" }).click();
    await expect(page.getByText("Calça Jeans Atualizada", { exact: true })).toBeVisible();
    await expect.poll(() => consultas).toBe(2);
  });
});

test.describe("vendas", () => {
  test("permite tentar novamente quando o carregamento inicial falha", async ({ page }) => {
    await autenticar(page);
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin === "http://localhost:8080" && await responderPreflight(route)) return;
      await route.fallback();
    });

    let consultasClientes = 0;
    await page.route("http://localhost:8080/clientes**", async (route) => {
      if (await responderPreflight(route)) return;
      consultasClientes += 1;

      if (consultasClientes === 1) {
        await route.fulfill({
          status: 503,
          headers: corsHeaders,
          contentType: "application/json",
          body: JSON.stringify({ message: "Serviço temporariamente indisponível" }),
        });
        return;
      }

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

    await page.goto("/vendas");
    await expect(page.locator("main section[role=\"alert\"]")).toContainText("Não foi possível carregar clientes e produtos.");
    await expect(page.getByRole("button", { name: "Tentar novamente" })).toBeVisible();
    await expect.poll(() => consultasClientes).toBe(1);

    await page.getByRole("button", { name: "Tentar novamente" }).click();

    await expect(page.getByRole("heading", { name: "Nova Venda" })).toBeVisible();
    await expect(page.locator("select").nth(0).getByRole("option", { name: "Maria da Silva" })).toBeAttached();
    await expect.poll(() => consultasClientes).toBe(2);
  });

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

  test("soma quantidades do mesmo produto e permite removê-lo do carrinho", async ({ page }) => {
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

    await page.goto("/vendas");
    const seletorProduto = page.locator("select").nth(1);
    const campoQuantidade = page.getByPlaceholder("Quantidade");

    await seletorProduto.selectOption(String(produtoAtivo.id));
    await campoQuantidade.fill("2");
    await page.getByRole("button", { name: "Adicionar produto" }).click();

    await seletorProduto.selectOption(String(produtoAtivo.id));
    await campoQuantidade.fill("3");
    await page.getByRole("button", { name: "Adicionar produto" }).click();

    const linhaProduto = page.getByRole("row").filter({ hasText: "Camiseta Básica" });
    await expect(linhaProduto).toHaveCount(1);
    await expect(linhaProduto.getByRole("cell").nth(2)).toHaveText("5");
    await expect(linhaProduto.getByRole("cell").nth(3)).toContainText("249.50");
    await expect(page.getByText("R$ 249.50", { exact: true }).last()).toBeVisible();

    await linhaProduto.getByRole("button", { name: "Remover" }).click();
    await expect(page.getByText("Nenhum produto adicionado.")).toBeVisible();
    await expect(page.getByText("R$ 0.00", { exact: true })).toBeVisible();
  });

  test("mantém o carrinho após falha da API e permite tentar novamente", async ({ page }) => {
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

    let tentativas = 0;
    const payloads: unknown[] = [];
    const mensagensDialog: string[] = [];
    await page.route("http://localhost:8080/vendas**", async (route) => {
      if (await responderPreflight(route)) return;
      if (route.request().method() !== "POST") {
        await route.continue();
        return;
      }

      tentativas += 1;
      payloads.push(route.request().postDataJSON());

      if (tentativas === 1) {
        await route.fulfill({
          status: 409,
          headers: corsHeaders,
          contentType: "text/plain",
          body: "Estoque insuficiente no momento.",
        });
        return;
      }

      await route.fulfill({
        status: 201,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify({
          id: 43,
          cliente: { id: cliente.id, nome: cliente.nome },
          itens: [],
          dataVenda: "2026-12-04T10:00:00",
          total: 99.8,
          status: "FINALIZADA",
        }),
      });
    });

    page.on("dialog", async (dialog) => {
      mensagensDialog.push(dialog.message());
      await dialog.accept();
    });

    await page.goto("/vendas");
    await page.locator("select").nth(0).selectOption(String(cliente.id));
    await page.locator("select").nth(1).selectOption(String(produtoAtivo.id));
    await page.getByPlaceholder("Quantidade").fill("2");
    await page.getByRole("button", { name: "Adicionar produto" }).click();

    await page.getByRole("button", { name: "Finalizar venda" }).click();

    await expect.poll(() => tentativas).toBe(1);
    await expect.poll(() => mensagensDialog.length).toBe(1);
    expect(mensagensDialog[0]).toBe("Estoque insuficiente no momento.");

    const linhaProduto = page.getByRole("row").filter({ hasText: "Camiseta Básica" });
    await expect(linhaProduto).toBeVisible();
    await expect(linhaProduto.getByRole("cell").nth(2)).toHaveText("2");
    await expect(page.getByText("R$ 99.80", { exact: true }).last()).toBeVisible();

    await page.getByRole("button", { name: "Finalizar venda" }).click();

    await expect.poll(() => tentativas).toBe(2);
    await expect.poll(() => mensagensDialog.length).toBe(2);
    expect(mensagensDialog[1]).toBe("Venda #43 realizada com sucesso!");
    expect(payloads).toEqual([
      { clienteId: cliente.id, itens: [{ produtoId: produtoAtivo.id, quantidade: 2 }] },
      { clienteId: cliente.id, itens: [{ produtoId: produtoAtivo.id, quantidade: 2 }] },
    ]);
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

    await page.route("http://localhost:8080/vendas/pagina**", async (route) => {
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify({
          content: [venda],
          number: 0,
          size: 10,
          totalElements: 1,
          totalPages: 1,
          first: true,
          last: true,
        }),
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

  test("navega entre páginas do histórico de vendas", async ({ page }) => {
    await autenticar(page);
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin === "http://localhost:8080" && await responderPreflight(route)) return;
      await route.fallback();
    });

    const segundaVenda = {
      ...venda,
      id: 43,
      dataVenda: "2026-12-04T10:00:00",
      status: "FINALIZADA",
    };
    const paginasConsultadas: string[] = [];

    await page.route("http://localhost:8080/vendas/pagina**", async (route) => {
      const url = new URL(route.request().url());
      const pagina = url.searchParams.get("pagina") ?? "0";
      paginasConsultadas.push(pagina);
      const conteudo = pagina === "0" ? [venda] : [segundaVenda];

      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify({
          content: conteudo,
          number: Number(pagina),
          size: 1,
          totalElements: 2,
          totalPages: 2,
          first: pagina === "0",
          last: pagina === "1",
        }),
      });
    });

    await page.goto("/vendas/historico");
    await expect(page.getByText("#42")).toBeVisible();
    await expect(page.getByText("Página 1 de 2")).toBeVisible();

    await page.getByRole("button", { name: "Próxima" }).click();
    await expect(page.getByText("#43")).toBeVisible();
    await expect(page.getByText("Página 2 de 2")).toBeVisible();
    await expect(page.getByText("#42")).toHaveCount(0);
    expect(paginasConsultadas).toEqual(["0", "1"]);

    await page.getByRole("button", { name: "Anterior" }).click();
    await expect(page.getByText("#42")).toBeVisible();
    await expect(page.getByText("Página 1 de 2")).toBeVisible();
  });

  test("apresenta estado vazio quando ainda não existem vendas", async ({ page }) => {
    await autenticar(page);
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin === "http://localhost:8080" && await responderPreflight(route)) return;
      await route.fallback();
    });
    await page.route("http://localhost:8080/vendas/pagina**", async (route) => {
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify({
          content: [],
          number: 0,
          size: 10,
          totalElements: 0,
          totalPages: 0,
          first: true,
          last: true,
        }),
      });
    });

    await page.goto("/vendas/historico");

    await expect(page.getByText("Nenhuma venda encontrada.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Nova Venda" })).toHaveAttribute("href", "/vendas");
  });
});


test.describe("cadastro de produtos", () => {
  async function prepararCadastro(page: import("@playwright/test").Page) {
    await page.addInitScript(() => {
      window.localStorage.setItem("loja_roupas_access_token", "e2e-token");
    });
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin === "http://localhost:8080" && await responderPreflight(route)) return;
      await route.fallback();
    });
    await page.route("http://localhost:8080/categorias**", async (route) => {
      if (await responderPreflight(route)) return;
      await route.fulfill({ status: 200, headers: corsHeaders, contentType: "application/json", body: JSON.stringify([{ id: 1, nome: "Jaquetas", ativo: true }]) });
    });
    await page.route("http://localhost:8080/marcas**", async (route) => {
      if (await responderPreflight(route)) return;
      await route.fulfill({ status: 200, headers: corsHeaders, contentType: "application/json", body: JSON.stringify([{ id: 2, nome: "Marca Teste", ativo: true }]) });
    });
    await page.route("http://localhost:8080/fornecedores/ativos**", async (route) => {
      if (await responderPreflight(route)) return;
      await route.fulfill({ status: 200, headers: corsHeaders, contentType: "application/json", body: JSON.stringify([{ id: 3, nome: "Fornecedor Teste", ativo: true }]) });
    });
  }

  async function preencherProduto(page: import("@playwright/test").Page) {
    await page.getByPlaceholder("Ex.: Camiseta Básica").fill("  Jaqueta Teste  ");
    await page.getByPlaceholder("Digite o código").fill(" SKU-TESTE-01 ");
    await page.getByPlaceholder("Descreva o produto").fill(" Produto de teste E2E ");
    await page.locator("select").nth(0).selectOption("1");
    await page.locator("select").nth(1).selectOption("2");
    await page.locator("select").nth(2).selectOption("3");
    await page.locator('input[type="number"]').nth(0).fill("40");
    await page.locator('input[type="number"]').nth(1).fill("89.90");
    await page.locator('input[type="number"]').nth(2).fill("12");
    await page.locator('input[type="number"]').nth(3).fill("4");
  }

  test("cadastra produto com dados normalizados e relacionamentos", async ({ page }) => {
    await prepararCadastro(page);
    let payload: Record<string, unknown> | undefined;
    await page.route("http://localhost:8080/produtos**", async (route) => {
      if (await responderPreflight(route)) return;
      if (route.request().method() === "POST") {
        payload = route.request().postDataJSON() as Record<string, unknown>;
        await route.fulfill({ status: 201, headers: corsHeaders, contentType: "application/json", body: JSON.stringify({ id: 99, ...payload }) });
        return;
      }
      await route.fulfill({ status: 200, headers: corsHeaders, contentType: "application/json", body: JSON.stringify([]) });
    });

    page.on("dialog", (dialog) => dialog.accept());
    await page.goto("/produtos/novo");
    await expect(page.getByRole("heading", { name: "Cadastrar produto" })).toBeVisible();
    await preencherProduto(page);
    await page.getByRole("button", { name: "Salvar produto" }).click();

    await expect.poll(() => payload).toEqual({
      nome: "Jaqueta Teste",
      descricao: "Produto de teste E2E",
      codigoBarras: "SKU-TESTE-01",
      categoria: "Jaquetas",
      categoriaRelacionada: { id: 1, nome: "Jaquetas", ativo: true },
      marca: { id: 2, nome: "Marca Teste", ativo: true },
      fornecedor: { id: 3 },
      precoCusto: 40,
      preco: 89.9,
      quantidadeEstoque: 12,
      estoqueMinimo: 4,
      ativo: true,
    });
    await expect(page).toHaveURL(/\/produtos$/);
  });

  test("informa quando o código de barras já está cadastrado", async ({ page }) => {
    await prepararCadastro(page);
    let requisicoesPost = 0;
    await page.route("http://localhost:8080/produtos**", async (route) => {
      if (await responderPreflight(route)) return;
      if (route.request().method() === "POST") {
        requisicoesPost += 1;
        await route.fulfill({ status: 409, headers: corsHeaders, contentType: "application/json", body: JSON.stringify({ message: "Conflito" }) });
        return;
      }
      await route.fulfill({ status: 200, headers: corsHeaders, contentType: "application/json", body: JSON.stringify([]) });
    });

    await page.goto("/produtos/novo");
    await preencherProduto(page);
    await page.getByRole("button", { name: "Salvar produto" }).click();

    await expect(page.getByText("Já existe um produto cadastrado com esse código de barras.")).toBeVisible();
    await expect(page.getByPlaceholder("Ex.: Camiseta Básica")).toHaveValue("  Jaqueta Teste  ");
    expect(requisicoesPost).toBe(1);
  });
});


test.describe("detalhes e edição de produtos", () => {
  test("exibe os dados completos do produto", async ({ page }) => {
    await autenticar(page);
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin === "http://localhost:8080" && await responderPreflight(route)) return;
      await route.fallback();
    });
    await page.route("http://localhost:8080/produtos/10", async (route) => {
      if (await responderPreflight(route)) return;
      await route.fulfill({
        status: 200,
        headers: corsHeaders,
        contentType: "application/json",
        body: JSON.stringify(produtoAtivo),
      });
    });

    await page.goto("/produtos/detalhes/10");

    await expect(page.getByRole("heading", { name: "Detalhes do Produto" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Camiseta Básica" })).toBeVisible();
    await expect(page.getByText("R$ 49,90")).toBeVisible();
    await expect(page.getByText("R$ 25,00")).toBeVisible();
    await expect(page.getByText("12 unidades")).toBeVisible();
    await expect(page.getByText("7890000000010")).toBeVisible();
  });

  test("carrega e salva alterações do produto", async ({ page }) => {
    await autenticar(page);
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin === "http://localhost:8080" && await responderPreflight(route)) return;
      await route.fallback();
    });
    await page.route("http://localhost:8080/categorias**", async (route) => {
      if (await responderPreflight(route)) return;
      await route.fulfill({ status: 200, headers: corsHeaders, contentType: "application/json", body: JSON.stringify([{ id: 1, nome: "Camisetas", ativo: true }]) });
    });
    await page.route("http://localhost:8080/marcas**", async (route) => {
      if (await responderPreflight(route)) return;
      await route.fulfill({ status: 200, headers: corsHeaders, contentType: "application/json", body: JSON.stringify([{ id: 1, nome: "Marca Teste", ativo: true }]) });
    });

    let payload: Record<string, unknown> | undefined;
    await page.route("http://localhost:8080/produtos/10", async (route) => {
      if (await responderPreflight(route)) return;
      if (route.request().method() === "PUT") {
        payload = route.request().postDataJSON() as Record<string, unknown>;
        await route.fulfill({ status: 200, headers: corsHeaders, contentType: "application/json", body: JSON.stringify({ id: 10, ...payload }) });
        return;
      }
      await route.fulfill({ status: 200, headers: corsHeaders, contentType: "application/json", body: JSON.stringify(produtoAtivo) });
    });

    page.on("dialog", (dialog) => dialog.accept());
    await page.goto("/produtos/editar/10");
    await expect(page.getByRole("heading", { name: "Editar produto" })).toBeVisible();
    await page.locator("form input:not([type='file'])").nth(0).fill("  Camiseta Atualizada  ");
    await page.locator("form input:not([type='file'])").nth(1).fill("  SKU-ATUALIZADO  ");
    await page.getByRole("button", { name: "Salvar alterações" }).click();

    await expect.poll(() => payload).toMatchObject({
      nome: "Camiseta Atualizada",
      codigoBarras: "SKU-ATUALIZADO",
      categoria: "Camisetas",
      preco: 49.9,
      quantidadeEstoque: 12,
      ativo: true,
    });
    await expect(page).toHaveURL(/\/produtos$/);
  });
});
