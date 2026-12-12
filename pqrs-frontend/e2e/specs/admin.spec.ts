import { expect, test } from '@playwright/test';
import {
  createPqrsViaApi,
  registerViaApi,
} from '../utils/api';
import { loginAs } from '../utils/flows';
import { AdminPage } from '../pages/admin.page';
import {
  SEED_USERS,
  uniqueEmail,
  uniqueTitle,
} from '../utils/test-data';

test.describe('E2E Administración (UI)', () => {
  test('FE-09 impide el acceso al panel de administración a un usuario normal', async ({
    page,
    request,
  }) => {
    const session = await registerViaApi(request);
    await loginAs(page, session);

    await page.goto('/admin');

    await expect(page).toHaveURL(/\/forbidden$/);
  });

  test('FE-10 permite al admin cambiar el estado de una PQRS', async ({
    page,
    request,
  }) => {
    const citizen = await registerViaApi(request);
    const title = uniqueTitle('Admin estado');
    const pqrs = await createPqrsViaApi(request, citizen.accessToken, {
      titulo: title,
    });

    await loginAs(page, SEED_USERS.admin);

    const admin = new AdminPage(page);
    await admin.goto();
    await admin.openTab('PQRS');

    await expect(admin.pqrsRow(title)).toBeVisible();
    await admin.openPqrs(title);
    await expect(page.locator('.detail-title')).toContainText(title);

    const responsePromise = page.waitForResponse(
      (response) =>
        response.url().includes(`/api/pqrs/${pqrs.id}/status`) &&
        response.request().method() === 'PATCH',
    );
    await admin.changeStatus('en_proceso');

    expect((await responsePromise).status()).toBe(200);
    await expect(
      page.locator('.detail-title-group .badge-estado'),
    ).toContainText('En proceso');
  });

  test('FE-11 permite al admin crear un usuario', async ({ page }) => {
    const email = uniqueEmail('admin-ui');
    await loginAs(page, SEED_USERS.admin);

    const admin = new AdminPage(page);
    await admin.goto();
    await admin.openTab('Usuarios');

    const responsePromise = page.waitForResponse(
      (response) =>
        response.url().endsWith('/api/users') &&
        response.request().method() === 'POST',
    );
    await admin.createUser({
      nombre: 'Usuario Creado UI',
      email,
      password: 'UiUser#2026',
      rol: 'usuario',
    });

    expect((await responsePromise).status()).toBe(201);
    await expect(admin.userRow(email)).toBeVisible();
  });
});
