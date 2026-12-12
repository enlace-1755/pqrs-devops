import { get, postMultipart } from './helpers/api';
import type { Session } from './helpers/auth';
import { registerUser } from './helpers/auth';
import { createPqrs, forgedPdfFile, pdfFile } from './helpers/pqrs';
import { uniqueTitle, validDescription } from './helpers/data';

describe('E2E Adjuntos (HTTP)', () => {
  let session: Session;

  beforeAll(async () => {
    session = await registerUser();
  });

  it('BE-18 acepta un PDF válido al crear la PQRS', async () => {
    const created = await createPqrs(session.accessToken, {
      titulo: uniqueTitle('Con adjunto'),
      files: [pdfFile('soporte.pdf')],
    });

    expect(created.attachments).toHaveLength(1);
    expect(created.attachments?.[0]).toMatchObject({
      filename: 'soporte.pdf',
      mimetype: 'application/pdf',
    });
  });

  it('BE-19 rechaza un tipo de archivo no permitido', async () => {
    const response = await postMultipart(
      '/pqrs',
      {
        titulo: uniqueTitle('Tipo inválido'),
        descripcion: validDescription(),
        tipo: 'peticion',
      },
      [
        {
          field: 'files',
          filename: 'nota.txt',
          contentType: 'text/plain',
          buffer: Buffer.from('contenido de texto plano', 'utf8'),
        },
      ],
      session.accessToken,
    );

    expect(response.status).toBe(415);
  });

  it('BE-20 rechaza un archivo con firma binaria falsificada', async () => {
    const response = await postMultipart(
      '/pqrs',
      {
        titulo: uniqueTitle('Firma falsa'),
        descripcion: validDescription(),
        tipo: 'peticion',
      },
      [forgedPdfFile()],
      session.accessToken,
    );

    expect(response.status).toBe(415);
  });

  it('BE-21 rechaza más de cinco archivos', async () => {
    const files = Array.from({ length: 6 }, (_, index) =>
      pdfFile(`soporte-${index}.pdf`),
    );

    const response = await postMultipart(
      '/pqrs',
      {
        titulo: uniqueTitle('Demasiados archivos'),
        descripcion: validDescription(),
        tipo: 'peticion',
      },
      files,
      session.accessToken,
    );

    expect(response.status).toBe(400);
  });

  it('BE-22 permite agregar adjuntos a una PQRS existente', async () => {
    const created = await createPqrs(session.accessToken, {
      titulo: uniqueTitle('Adjuntos posteriores'),
    });

    const added = await postMultipart<{
      attachments: Array<{ filename: string }>;
    }>(
      `/pqrs/${created.id}/attachments`,
      {},
      [pdfFile('extra.pdf')],
      session.accessToken,
    );

    expect(added.status).toBe(201);
    expect(added.body.attachments.map((file) => file.filename)).toContain(
      'extra.pdf',
    );

    const detail = await get<{ attachments: Array<{ filename: string }> }>(
      `/pqrs/${created.id}`,
      session.accessToken,
    );
    expect(detail.status).toBe(200);
    expect(detail.body.attachments.map((file) => file.filename)).toContain(
      'extra.pdf',
    );
  });
});
