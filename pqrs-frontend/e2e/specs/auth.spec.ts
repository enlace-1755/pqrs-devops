import { expect, test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { RegisterPage } from '../pages/register.page';
import { registerViaApi } from '../utils/api';
import { loginAs, logout } from '../utils/flows';
import {
  DEFAULT_PASSWORD,
  uniqueEmail,
} from '../utils/test-data';

test.describe('E2E Autenticación (UI)', () => {
  test('FE-01 registra una cuenta y accede al dashboard', async ({
    page,
  }) => {
    const registerPage = new RegisterPage(page);
    const email = uniqueEmail('registro');

    await registerPage.goto();
    await registerPage.fill({
      nombre: 'Carlos Prueba',
      email,
      password: DEFAULT_PASSWORD,
      confirmPassword: DEFAULT_PASSWORD,
    });

    await expect(registerPage.submit).toBeEnabled();
    const responsePromise = page.waitForResponse(
      (response) =>
        response.url().includes('/api/auth/register') &&
        response.request().method() === 'POST',
    );
    await registerPage.submitForm();

    expect((await responsePromise).status()).toBe(201);
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.locator('.profile-name')).toContainText('Carlos Prueba');
  });

  test('FE-02 muestra validación cuando las contraseñas no coinciden', async ({
    page,
  }) => {
    const registerPage = new RegisterPage(page);

    await registerPage.goto();
    await registerPage.nombre.fill('Laura Prueba');
    await registerPage.email.fill(uniqueEmail('mismatch'));
    await registerPage.password.fill(DEFAULT_PASSWORD);
    await registerPage.confirmPassword.fill('OtraClave@2026');
    await registerPage.confirmPassword.blur();

    await expect(
      page.getByText('Las contraseñas no coinciden.'),
    ).toBeVisible();
    await expect(registerPage.submit).toBeDisabled();
  });

  test('FE-03 inicia sesión con un usuario ciudadano', async ({
    page,
    request,
  }) => {
    const session = await registerViaApi(request);

    await loginAs(page, session);

    await expect(page).toHaveURL(/\/pqrs$/);
    await expect(
      page.getByRole('heading', { name: 'Mis PQRS' }),
    ).toBeVisible();
  });

  test('FE-04 rechaza credenciales inválidas', async ({ page, request }) => {
    const session = await registerViaApi(request);
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login(session.email, 'Incorrecta#2026');

    await expect(loginPage.error).toContainText(
      'Correo o contraseña incorrectos',
    );
    await expect(page).toHaveURL(/\/login(?:\?.*)?$/);
  });

  test('FE-05 redirige a login al acceder a una ruta protegida', async ({
    page,
  }) => {
    await page.goto('/pqrs');

    await expect(page).toHaveURL(/\/login\?returnUrl=/);
    await expect(page.locator('#login-email')).toBeVisible();
  });

  test('FE-12 cierra sesión y vuelve al login', async ({ page, request }) => {
    const session = await registerViaApi(request);
    await loginAs(page, session);
    await expect(page).toHaveURL(/\/pqrs$/);

    await logout(page);

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.locator('#login-email')).toBeVisible();
  });
});
