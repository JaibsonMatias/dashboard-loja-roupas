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
  await expect(page).toHaveURL(/\\/$/);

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
  await expect(page).toHaveURL(/\\/$/);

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

