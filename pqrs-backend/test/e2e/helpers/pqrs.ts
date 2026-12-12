import type { MultipartFile } from './api';
import { assertStatus, postJson, postMultipart } from './api';
import { uniqueTitle, validDescription } from './data';

export interface CreatePqrsOptions {
  titulo?: string;
  descripcion?: string;
  tipo?: 'peticion' | 'queja' | 'reclamo' | 'sugerencia';
  prioridad?: 'baja' | 'media' | 'alta' | 'urgente';
  files?: MultipartFile[];
}

export interface CreatedPqrs {
  id: string;
  radicado: string;
  titulo: string;
  estado: string;
  prioridad: string;
  tipo: string;
  attachments?: Array<{ id: string; filename: string; mimetype: string }>;
}

export function pdfFile(filename = 'soporte.pdf'): MultipartFile {
  return {
    field: 'files',
    filename,
    contentType: 'application/pdf',
    buffer: Buffer.from(
      '%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n' +
        '2 0 obj\n<< /Type /Pages /Kids [] /Count 0 >>\nendobj\n' +
        'trailer\n<< /Root 1 0 R >>\n%%EOF\n',
      'utf8',
    ),
  };
}

export function forgedPdfFile(filename = 'falso.pdf'): MultipartFile {
  return {
    field: 'files',
    filename,
    contentType: 'application/pdf',
    buffer: Buffer.from('esto no es un pdf', 'utf8'),
  };
}

export async function createPqrs(
  token: string,
  options: CreatePqrsOptions = {},
): Promise<CreatedPqrs> {
  const response = await postMultipart<CreatedPqrs>(
    '/pqrs',
    {
      titulo: options.titulo ?? uniqueTitle(),
      descripcion: options.descripcion ?? validDescription(),
      tipo: options.tipo ?? 'peticion',
      prioridad: options.prioridad ?? 'media',
    },
    options.files ?? [],
    token,
  );

  assertStatus(response, 201);
  return response.body;
}

export async function createRespuesta(
  token: string,
  pqrsId: string,
  contenido = 'Respuesta de prueba con longitud suficiente para la validación.',
): Promise<{ id: string; contenido: string }> {
  const response = await postJson<{ id: string; contenido: string }>(
    `/pqrs/${pqrsId}/respuestas`,
    { contenido },
    token,
  );

  assertStatus(response, 201);
  return response.body;
}
