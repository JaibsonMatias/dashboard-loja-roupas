import { test, expect } from '@playwright/test';

test('renderiza a tela de login com campos acessíveis', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Acessar dashboard' })).toBeVisible();
  await expect(page.getByLabel('Usuário')).toBeVisible();
  await expect(page.getByLabel('Senha')).toBeVisible();
});

test('exige usuário e senha antes de enviar o formulário', async ({ page }) => {
  await page.goto('/login');
  const usuario = page.getByLabel('Usuário');
  const senha = page.getByLabel('Senha');
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(usuario).toBeFocused();
  await expect(usuario).toHaveJSProperty('validity.valid', false);
  await expect(senha).toHaveJSProperty('validity.valid', false);
  await expect(page).toHaveURL(/\/login$/);
});
