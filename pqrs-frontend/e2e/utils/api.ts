import { APIRequestContext, expect } from '@playwright/test';
import {
  DEFAULT_PASSWORD,
  uniqueEmail,
  uniqueTitle,
  validDescription,
} from './test-data';

export interface FilePayload {
  name: string;
  mimeType: string;
  buffer: Buffer;
}

export const API_BASE =
  process.env.E2E_API_URL ?? 'http://localhost:13000/api';

export interface ApiUser {
  id: string;
  nombre: string;
  email: string;
  rol: 'admin' | 'supervisor' | 'usuario';
}

export interface ApiSession {
  email: string;
  password: string;
  user: ApiUser;
  accessToken: string;
}

export interface ApiPqrs {
  id: string;
  radicado: string;
  titulo: string;
  estado: string;
  prioridad: string;
  tipo: string;
}

function authHeaders(token?: string): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function pdfPayload(filename = 'soporte.pdf'): FilePayload {
  return {
    name: filename,
    mimeType: 'application/pdf',
    buffer: Buffer.from(
      '%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n' +
        '2 0 obj\n<< /Type /Pages /Kids [] /Count 0 >>\nendobj\n' +
        'trailer\n<< /Root 1 0 R >>\n%%EOF\n',
      'utf8',
    ),
  };
}

export async function registerViaApi(
  api: APIRequestContext,
  overrides: Partial<Pick<ApiSession, 'email' | 'password'>> & {
    nombre?: string;
  } = {},
): Promise<ApiSession> {
  const email = overrides.email ?? uniqueEmail();
  const password = overrides.password ?? DEFAULT_PASSWORD;

  const response = await api.post(`${API_BASE}/auth/register`, {
    data: {
      nombre: overrides.nombre ?? 'Prueba End To End',
      email,
      password,
      confirmPassword: password,
    },
  });

  expect(response.status()).toBe(201);
  const body = (await response.json()) as {
    user: ApiUser;
    accessToken: string;
  };

  return { email, password, user: body.user, accessToken: body.accessToken };
}

export async function loginViaApi(
  api: APIRequestContext,
  email: string,
  password: string,
): Promise<ApiSession> {
  const response = await api.post(`${API_BASE}/auth/login`, {
    data: { email, password },
  });

  expect(response.status()).toBe(200);
  const body = (await response.json()) as {
    user: ApiUser;
    accessToken: string;
  };

  return { email, password, user: body.user, accessToken: body.accessToken };
}

export async function createPqrsViaApi(
  api: APIRequestContext,
  token: string,
  options: {
    titulo?: string;
    descripcion?: string;
    tipo?: 'peticion' | 'queja' | 'reclamo' | 'sugerencia';
    prioridad?: 'baja' | 'media' | 'alta' | 'urgente';
    withAttachment?: boolean;
  } = {},
): Promise<ApiPqrs> {
  const multipart: Record<string, unknown> = {
    titulo: options.titulo ?? uniqueTitle(),
    descripcion: options.descripcion ?? validDescription(),
    tipo: options.tipo ?? 'peticion',
    prioridad: options.prioridad ?? 'media',
  };

  if (options.withAttachment) {
    multipart['files'] = pdfPayload();
  }

  const response = await api.post(`${API_BASE}/pqrs`, {
    headers: authHeaders(token),
    multipart: multipart as any,
  });

  expect(response.status()).toBe(201);
  return (await response.json()) as ApiPqrs;
}

export async function updatePqrsStatusViaApi(
  api: APIRequestContext,
  token: string,
  pqrsId: string,
  estado: string,
): Promise<void> {
  const response = await api.patch(`${API_BASE}/pqrs/${pqrsId}/status`, {
    headers: authHeaders(token),
    data: { estado },
  });

  expect(response.status()).toBe(200);
}
