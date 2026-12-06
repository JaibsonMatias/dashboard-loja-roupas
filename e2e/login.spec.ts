import { test, expect } from "@playwright/test";

test.describe("autenticação", () => {
  test("realiza login e armazena o token JWT", async ({ page }) => {
    await page.route("**/auth/login", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          token: "e2e-token",
          tokenType: "Bearer",
          expiresInSeconds: 3600,
          username: "admin",
        }),
      });
    });

    await page.goto("/login");
    await page.getByLabel("Usuário").fill("admin");
    await page.getByLabel("Senha").fill("senha-de-teste");
    await page.getByRole("button", { name: "Entrar" }).click();

    await expect(page).toHaveURL(/\/$/);
    await expect
      .poll(() =>
        page.evaluate(() =>
          window.localStorage.getItem("loja_roupas_access_token"),
        ),
      )
      .toBe("e2e-token");
  });

  test("exibe erro e não armazena token quando as credenciais são inválidas", async ({
    page,
  }) => {
    await page.route("**/auth/login", async (route) => {
      await route.fulfill({
        status: 401,
        contentType: "application/json",
        body: JSON.stringify({ message: "Unauthorized" }),
      });
    });

    await page.goto("/login");
    await page.getByLabel("Usuário").fill("admin");
    await page.getByLabel("Senha").fill("senha-incorreta");
    await page.getByRole("button", { name: "Entrar" }).click();

    await expect(
      page.getByText("Usuário ou senha inválidos.", { exact: true }),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
    await expect
      .poll(() =>
        page.evaluate(() =>
          window.localStorage.getItem("loja_roupas_access_token"),
        ),
      )
      .toBeNull();
  });

  test("valida campos obrigatórios antes de enviar o formulário", async ({
    page,
  }) => {
    await page.goto("/login");

    await expect(page.getByLabel("Usuário")).toHaveAttribute("required", "");
    await expect(page.getByLabel("Senha")).toHaveAttribute("required", "");
    await expect(page.getByLabel("Senha")).toHaveAttribute("type", "password");
    await expect(page.getByRole("button", { name: "Entrar" })).toBeEnabled();
  });

  test("impede o envio quando os campos obrigatórios estão vazios", async ({ page }) => {
    await page.goto("/login");
    const usuario = page.getByLabel("Usuário");
    const senha = page.getByLabel("Senha");

    await page.getByRole("button", { name: "Entrar" }).click();

    await expect(usuario).toBeFocused();
    await expect(usuario).toHaveJSProperty("validity.valid", false);
    await expect(senha).toHaveJSProperty("validity.valid", false);
    await expect(page).toHaveURL(/\\/login$/);
  });
});
