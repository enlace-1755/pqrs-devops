import { get, patchJson, postJson } from './helpers/api';
import type { Session } from './helpers/auth';
import { loginSeedUser, registerUser } from './helpers/auth';
import { createPqrs, createRespuesta } from './helpers/pqrs';
import { uniqueTitle, validDescription } from './helpers/data';

interface PaginatedPqrs {
  data: Array<{ id: string; titulo: string; estado: string }>;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

describe('E2E PQRS (HTTP)', () => {
  let owner: Session;
  let other: Session;

  beforeAll(async () => {
    owner = await registerUser();
    other = await registerUser();
  });

  it('BE-11 crea una PQRS válida con radicado y la lista para su dueño', async () => {
    const title = uniqueTitle('Creación E2E');

    const created = await createPqrs(owner.accessToken, { titulo: title });

    expect(created.id).toEqual(expect.any(String));
    expect(created.radicado).toMatch(/^RS\d{4}-\d{4}$/);
    expect(created.estado).toBe('pendiente');

    const list = await get<PaginatedPqrs>('/pqrs', owner.accessToken);
    expect(list.status).toBe(200);
    expect(list.body.data.some((item) => item.id === created.id)).toBe(true);
  });

  it('BE-12 rechaza una PQRS con título demasiado corto', async () => {
    const response = await postJson(
      '/pqrs',
      {
        titulo: 'Corto',
        descripcion: validDescription(),
        tipo: 'peticion',
      },
      owner.accessToken,
    );

    expect(response.status).toBe(422);
  });

  it('BE-13 aísla las PQRS entre usuarios', async () => {
    const created = await createPqrs(owner.accessToken, {
      titulo: uniqueTitle('Privada'),
    });

    const list = await get<PaginatedPqrs>('/pqrs', other.accessToken);
    expect(list.status).toBe(200);
    expect(list.body.data.some((item) => item.id === created.id)).toBe(false);

    const detail = await get(`/pqrs/${created.id}`, other.accessToken);
    expect(detail.status).toBe(403);
  });

  it('BE-14 permite al dueño responder y refleja la respuesta en el detalle', async () => {
    const created = await createPqrs(owner.accessToken);
    const contenido = 'Respuesta del ciudadano con el detalle solicitado en la PQRS.';

    await createRespuesta(owner.accessToken, created.id, contenido);

    const detail = await get<{
      respuestas: Array<{ contenido: string }>;
      estado: string;
    }>(`/pqrs/${created.id}`, owner.accessToken);

    expect(detail.status).toBe(200);
    expect(detail.body.respuestas.map((r) => r.contenido)).toContain(contenido);
  });

  it('BE-15 permite al admin cambiar estado y registra historial; rechaza transición inválida', async () => {
    const adminSession = await loginSeedUser('admin');

    const created = await createPqrs(owner.accessToken);

    const updated = await patchJson<{ estado: string }>(
      `/pqrs/${created.id}/status`,
      { estado: 'en_proceso' },
      adminSession.accessToken,
    );
    expect(updated.status).toBe(200);
    expect(updated.body.estado).toBe('en_proceso');

    const historial = await get<Array<{ tipoEvento: string }>>(
      `/pqrs/${created.id}/historial`,
      adminSession.accessToken,
    );
    expect(historial.status).toBe(200);
    expect(historial.body.map((event) => event.tipoEvento)).toContain(
      'estado_cambiado',
    );

    const invalid = await patchJson(
      `/pqrs/${created.id}/status`,
      { estado: 'pendiente' },
      adminSession.accessToken,
    );
    expect(invalid.status).toBe(400);
  });

  it('BE-16 consulta públicamente por radicado y devuelve 404 si no existe', async () => {
    const created = await createPqrs(owner.accessToken);

    const found = await get<{ radicado: string }>(
      `/pqrs/track/${created.radicado}`,
    );
    expect(found.status).toBe(200);
    expect(found.body.radicado).toBe(created.radicado);

    const missing = await get('/pqrs/track/RS0000-9999');
    expect(missing.status).toBe(404);
  });

  it('BE-17 impone el límite de 10 PQRS activas por usuario', async () => {
    const limited = await registerUser();

    for (let index = 0; index < 10; index += 1) {
      await createPqrs(limited.accessToken, {
        titulo: uniqueTitle(`Activa ${index}`),
      });
    }

    const response = await postJson(
      '/pqrs',
      {
        titulo: uniqueTitle('Excedida'),
        descripcion: validDescription(),
        tipo: 'peticion',
      },
      limited.accessToken,
    );

    expect(response.status).toBe(400);
    expect(JSON.stringify(response.body)).toContain('límite de 10');
  });
});
