import { test, expect } from "@playwright/test";

test("realiza login real pela interface contra a API integrada", async ({ page }) => {
  test.skip(
    process.env.INTEGRATED_API_SMOKE !== "true",
    "Este cenário exige a API real iniciada pela rotina integrada.",
  );

  const username = process.env.E2E_ADMIN_USERNAME;
  const password = process.env.E2E_ADMIN_PASSWORD;

  test.skip(
    !username || !password,
    "Credenciais descartáveis de integração não foram configuradas.",
  );

  await page.goto("/login");
  await page.getByLabel("Usuário").fill(username!);
  await page.getByLabel("Senha").fill(password!);
  await page.getByRole("button", { name: "Entrar" }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(
    page.getByRole("heading", { name: "Dashboard da Loja" }),
  ).toBeVisible();

  await expect
    .poll(() =>
      page.evaluate(() =>
        window.localStorage.getItem("loja_roupas_access_token"),
      ),
    )
    .not.toBeNull();
});

test("carrega produtos pela API real após autenticação no navegador", async ({ page }) => {
  test.skip(
    process.env.INTEGRATED_API_SMOKE !== "true",
    "Este cenário exige a API real iniciada pela rotina integrada.",
  );

  const username = process.env.E2E_ADMIN_USERNAME;
  const password = process.env.E2E_ADMIN_PASSWORD;

  test.skip(
    !username || !password,
    "Credenciais descartáveis de integração não foram configuradas.",
  );

  await page.goto("/login");
  await page.getByLabel("Usuário").fill(username!);
  await page.getByLabel("Senha").fill(password!);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/$/);

  const produtosResponsePromise = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return url.pathname === "/produtos" && response.request().method() === "GET";
  });

  await page.goto("/produtos");
  const produtosResponse = await produtosResponsePromise;

  expect(produtosResponse.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Produtos" })).toBeVisible();
});


test("carrega fornecedores pela API real após autenticação no navegador", async ({ page }) => {
  test.skip(
    process.env.INTEGRATED_API_SMOKE !== "true",
    "Este cenário exige a API real iniciada pela rotina integrada.",
  );

  const username = process.env.E2E_ADMIN_USERNAME;
  const password = process.env.E2E_ADMIN_PASSWORD;

  test.skip(
    !username || !password,
    "Credenciais descartáveis de integração não foram configuradas.",
  );

  await page.goto("/login");
  await page.getByLabel("Usuário").fill(username!);
  await page.getByLabel("Senha").fill(password!);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/$/);

  const fornecedoresResponsePromise = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return url.pathname === "/fornecedores" && response.request().method() === "GET";
  });

  await page.goto("/fornecedores");
  const fornecedoresResponse = await fornecedoresResponsePromise;

  expect(fornecedoresResponse.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Fornecedores" })).toBeVisible();
  await expect(page.getByText("Total de fornecedores")).toBeVisible();
});

test("carrega o histórico de vendas pela API real após autenticação", async ({ page }) => {
  test.skip(
    process.env.INTEGRATED_API_SMOKE !== "true",
    "Este cenário exige a API real iniciada pela rotina integrada.",
  );

  const username = process.env.E2E_ADMIN_USERNAME;
  const password = process.env.E2E_ADMIN_PASSWORD;

  test.skip(
    !username || !password,
    "Credenciais descartáveis de integração não foram configuradas.",
  );

  await page.goto("/login");
  await page.getByLabel("Usuário").fill(username!);
  await page.getByLabel("Senha").fill(password!);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/$/);

  const historicoResponsePromise = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return url.pathname === "/vendas/pagina"
      && response.request().method() === "GET";
  });

  await page.goto("/vendas/historico");
  const historicoResponse = await historicoResponsePromise;

  expect(historicoResponse.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Histórico de Vendas" })).toBeVisible();
});

test("carrega os alertas de estoque pela API real após autenticação", async ({ page }) => {
  test.skip(
    process.env.INTEGRATED_API_SMOKE !== "true",
    "Este cenário exige a API real iniciada pela rotina integrada.",
  );

  const username = process.env.E2E_ADMIN_USERNAME;
  const password = process.env.E2E_ADMIN_PASSWORD;

  test.skip(
    !username || !password,
    "Credenciais descartáveis de integração não foram configuradas.",
  );

  await page.goto("/login");
  await page.getByLabel("Usuário").fill(username!);
  await page.getByLabel("Senha").fill(password!);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/$/);

  const alertasResponsePromise = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return url.pathname === "/produtos/estoque-baixo"
      && response.request().method() === "GET";
  });

  await page.goto("/estoque/alertas");
  const alertasResponse = await alertasResponsePromise;

  expect(alertasResponse.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Alertas de Estoque" })).toBeVisible();
});


test("cancela venda real, restaura estoque e consolida movimentações e relatórios", async ({ page, request }) => {
  test.skip(
    process.env.INTEGRATED_API_SMOKE !== "true",
    "Este cenário exige a API real e o PostgreSQL descartável da rotina integrada.",
  );

  const username = process.env.E2E_ADMIN_USERNAME;
  const password = process.env.E2E_ADMIN_PASSWORD;
  test.skip(
    !username || !password,
    "Credenciais descartáveis de integração não foram configuradas.",
  );

  await page.goto("/login");
  await page.getByLabel("Usuário").fill(username!);
  await page.getByLabel("Senha").fill(password!);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/$/);

  const token = await page.evaluate(() =>
    window.localStorage.getItem("loja_roupas_access_token"),
  );
  expect(token).toBeTruthy();

  const apiUrl = "http://127.0.0.1:8080";
  const headers = { Authorization: `Bearer ${token}` };
  const cpfBase = String(Date.now()).slice(-9).padStart(9, "0");
  const calcularDigitoCpf = (valor: string, pesoInicial: number) => {
    const soma = [...valor].reduce(
      (total, digito, indice) => total + Number(digito) * (pesoInicial - indice),
      0,
    );
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };
  const primeiroDigitoCpf = calcularDigitoCpf(cpfBase, 10);
  const cpf = cpfBase + primeiroDigitoCpf
    + calcularDigitoCpf(cpfBase + primeiroDigitoCpf, 11);
  const inicio = new Date(Date.now() - 60_000).toISOString().slice(0, 19);
  const fim = new Date(Date.now() + 5 * 60_000).toISOString().slice(0, 19);

  const clienteResponse = await request.post(`${apiUrl}/clientes`, {
    headers,
    data: {
      nome: "Cliente E2E Cancelamento",
      telefone: "11987654321",
      email: `e2e-cancelamento-${Date.now()}@example.com`,
      cpf,
      endereco: "Rua de Testes, 100",
    },
  });
  expect(clienteResponse.status()).toBe(201);
  const cliente = await clienteResponse.json() as { id: number };

  const produtoResponse = await request.post(`${apiUrl}/produtos`, {
    headers,
    data: {
      nome: "Produto E2E Cancelamento",
      descricao: "Cadastro descartável para teste integrado",
      preco: 12.5,
      precoCusto: 5,
      quantidadeEstoque: 8,
      estoqueMinimo: 2,
      codigoBarras: `E2E-CANCELAMENTO-${Date.now()}`,
      categoria: "Testes",
      ativo: true,
    },
  });
  expect(produtoResponse.status()).toBe(201);
  const produto = await produtoResponse.json() as { id: number };

  const entradaResponse = await request.post(`${apiUrl}/movimentacoes-estoque`, {
    headers,
    data: {
      produtoId: produto.id,
      tipo: "ENTRADA",
      quantidade: 3,
      motivo: "Entrada automatizada E2E",
      responsavel: "CI",
    },
  });
  expect(entradaResponse.status()).toBe(201);

  const saidaResponse = await request.post(`${apiUrl}/movimentacoes-estoque`, {
    headers,
    data: {
      produtoId: produto.id,
      tipo: "SAIDA",
      quantidade: 1,
      motivo: "Saída automatizada E2E",
      responsavel: "CI",
    },
  });
  expect(saidaResponse.status()).toBe(201);

  const vendaResponse = await request.post(`${apiUrl}/vendas`, {
    headers,
    data: {
      clienteId: cliente.id,
      itens: [{ produtoId: produto.id, quantidade: 2 }],
    },
  });
  expect(vendaResponse.status()).toBe(201);
  const venda = await vendaResponse.json() as { id: number; status: string };
  expect(venda.status).toBe("FINALIZADA");

  const cancelamentoResponse = await request.patch(
    `${apiUrl}/vendas/${venda.id}/cancelar`,
    { headers },
  );
  expect(cancelamentoResponse.status()).toBe(200);
  const vendaCancelada = await cancelamentoResponse.json() as { status: string };
  expect(vendaCancelada.status).toBe("CANCELADA");

  const cancelamentoDuplicado = await request.patch(
    `${apiUrl}/vendas/${venda.id}/cancelar`,
    { headers },
  );
  expect(cancelamentoDuplicado.status()).toBe(409);

  const produtoAtualizadoResponse = await request.get(
    `${apiUrl}/produtos/${produto.id}`,
    { headers },
  );
  expect(produtoAtualizadoResponse.status()).toBe(200);
  const produtoAtualizado = await produtoAtualizadoResponse.json() as {
    quantidadeEstoque: number;
  };
  expect(produtoAtualizado.quantidadeEstoque).toBe(10);

  const movimentacoesResponse = await request.get(
    `${apiUrl}/movimentacoes-estoque/produto/${produto.id}`,
    { headers },
  );
  expect(movimentacoesResponse.status()).toBe(200);
  const movimentacoes = await movimentacoesResponse.json() as Array<{
    tipo: string;
    quantidade: number;
    estoqueAnterior: number;
    estoquePosterior: number;
  }>;
  expect(movimentacoes).toHaveLength(4);
  expect(movimentacoes.map((item) => item.tipo).sort()).toEqual([
    "CANCELAMENTO",
    "ENTRADA",
    "SAIDA",
    "VENDA",
  ]);
  expect(movimentacoes.find((item) => item.tipo === "ENTRADA")).toMatchObject({
    quantidade: 3,
    estoqueAnterior: 8,
    estoquePosterior: 11,
  });
  expect(movimentacoes.find((item) => item.tipo === "SAIDA")).toMatchObject({
    quantidade: 1,
    estoqueAnterior: 11,
    estoquePosterior: 10,
  });
  expect(movimentacoes.find((item) => item.tipo === "VENDA")).toMatchObject({
    quantidade: 2,
    estoqueAnterior: 10,
    estoquePosterior: 8,
  });
  expect(movimentacoes.find((item) => item.tipo === "CANCELAMENTO")).toMatchObject({
    quantidade: 2,
    estoqueAnterior: 8,
    estoquePosterior: 10,
  });

  const periodo = new URLSearchParams({ dataInicio: inicio, dataFim: fim });
  const relatorioResponse = await request.get(
    `${apiUrl}/movimentacoes-estoque/relatorio?${periodo.toString()}`,
    { headers },
  );
  expect(relatorioResponse.status()).toBe(200);
  await expect(relatorioResponse.json()).resolves.toMatchObject({
    totalEntradas: 3,
    totalSaidas: 1,
    totalVendas: 2,
    totalCancelamentos: 2,
    totalMovimentacoes: 4,
    saldoLiquidoEstoque: 2,
  });

  const relatorioDiarioResponse = await request.get(
    `${apiUrl}/movimentacoes-estoque/relatorio/diario?${periodo.toString()}`,
    { headers },
  );
  expect(relatorioDiarioResponse.status()).toBe(200);
  const relatorioDiario = await relatorioDiarioResponse.json() as Array<{
    totalEntradas: number;
    totalSaidas: number;
    totalVendas: number;
    totalCancelamentos: number;
  }>;
  expect(relatorioDiario).toHaveLength(1);
  expect(relatorioDiario[0]).toMatchObject({
    totalEntradas: 3,
    totalSaidas: 1,
    totalVendas: 2,
    totalCancelamentos: 2,
  });

  const relatorioMensalResponse = await request.get(
    `${apiUrl}/movimentacoes-estoque/relatorio/mensal?${periodo.toString()}`,
    { headers },
  );
  expect(relatorioMensalResponse.status()).toBe(200);
  const relatorioMensal = await relatorioMensalResponse.json() as Array<{
    totalEntradas: number;
    totalSaidas: number;
    totalVendas: number;
    totalCancelamentos: number;
  }>;
  expect(relatorioMensal).toHaveLength(1);
  expect(relatorioMensal[0]).toMatchObject({
    totalEntradas: 3,
    totalSaidas: 1,
    totalVendas: 2,
    totalCancelamentos: 2,
  });
});
