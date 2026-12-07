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
