import { expect, test } from '@playwright/test';
import {
  createPqrsViaApi,
  pdfPayload,
  registerViaApi,
} from '../utils/api';
import { loginAs } from '../utils/flows';
import {
  CreatePqrsPage,
  PqrsDetailPage,
  PqrsListPage,
} from '../pages/pqrs.page';
import {
  uniqueTitle,
  validDescription,
} from '../utils/test-data';

test.describe('E2E PQRS (UI)', () => {
  test('FE-06 crea una PQRS con adjunto desde el formulario', async ({
    page,
    request,
  }) => {
    const session = await registerViaApi(request);
    await loginAs(page, session);

    const createPage = new CreatePqrsPage(page);
    const listPage = new PqrsListPage(page);
    const title = uniqueTitle('PQRS con soporte');

    await createPage.goto();
    await createPage.fill({
      tipo: 'peticion',
      prioridad: 'media',
      titulo: title,
      descripcion: validDescription(),
    });
    await createPage.attach(pdfPayload('soporte.pdf'));

    const responsePromise = page.waitForResponse(
      (response) =>
        response.url().includes('/api/pqrs') &&
        response.request().method() === 'POST',
    );
    await createPage.submitForm();

    expect((await responsePromise).status()).toBe(201);
    await expect(page).toHaveURL(/\/pqrs$/);
    await expect(listPage.card(title)).toBeVisible();
  });

  test('FE-07 aísla y filtra las PQRS del usuario', async ({
    page,
    request,
  }) => {
    const owner = await registerViaApi(request);
    const other = await registerViaApi(request);
    const ownerTitle = uniqueTitle('Propia');
    const otherTitle = uniqueTitle('Ajena');

    await createPqrsViaApi(request, owner.accessToken, {
      titulo: ownerTitle,
    });
    await createPqrsViaApi(request, other.accessToken, {
      titulo: otherTitle,
    });

    await loginAs(page, owner);

    const listPage = new PqrsListPage(page);
    await expect(listPage.card(ownerTitle)).toBeVisible();
    await expect(listPage.card(otherTitle)).toHaveCount(0);

    const filteredPromise = page.waitForResponse(
      (response) =>
        response.url().includes('/api/pqrs') &&
        response.url().includes('estado=resuelto'),
    );
    await listPage.filterByStatus('resuelto');
    await filteredPromise;
    await expect(listPage.card(ownerTitle)).toHaveCount(0);

    await listPage.filterByStatus('');
    await expect(listPage.card(ownerTitle)).toBeVisible();
  });

  test('FE-08 consulta el detalle y agrega una respuesta', async ({
    page,
    request,
  }) => {
    const session = await registerViaApi(request);
    const pqrs = await createPqrsViaApi(request, session.accessToken, {
      titulo: uniqueTitle('Detalle E2E'),
    });

    await loginAs(page, session);

    const detailPage = new PqrsDetailPage(page);
    await detailPage.goto(pqrs.id);

    await expect(detailPage.title).toContainText(pqrs.titulo);

    const reply = 'Respuesta del ciudadano desde la interfaz E2E.';
    await detailPage.reply(reply);

    await expect(detailPage.chatThread).toContainText(reply);
  });
});
