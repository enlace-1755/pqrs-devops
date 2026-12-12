import request from 'supertest';

export const BASE_URL = process.env.E2E_BASE_URL ?? 'http://localhost:14000';
export const API_BASE_URL = process.env.E2E_API_URL ?? 'http://localhost:13000/api';

export interface ApiResponse<T = any> {
  status: number;
  body: T;
  headers: Record<string, any>;
}

function client() {
  return request(API_BASE_URL as any);
}

export function authHeader(token?: string): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function assertStatus<T>(response: ApiResponse<T>, expected: number): ApiResponse<T> {
  if (response.status !== expected) {
    throw new Error(
      `Se esperaba HTTP ${expected} pero se recibió HTTP ${response.status}. ` +
        `Respuesta: ${JSON.stringify(response.body)}`,
    );
  }
  return response;
}

export async function get<T = any>(
  path: string,
  token?: string,
): Promise<ApiResponse<T>> {
  const response = await client()
    .get(path)
    .set(authHeader(token))
    .set('Accept', 'application/json');
  return {
    status: response.status,
    body: response.body as T,
    headers: response.headers,
  };
}

export async function postJson<T = any>(
  path: string,
  body?: unknown,
  token?: string,
): Promise<ApiResponse<T>> {
  const response = await client()
    .post(path)
    .set(authHeader(token))
    .set('Accept', 'application/json')
    .send(body as any);
  return {
    status: response.status,
    body: response.body as T,
    headers: response.headers,
  };
}

export async function patchJson<T = any>(
  path: string,
  body?: unknown,
  token?: string,
): Promise<ApiResponse<T>> {
  const response = await client()
    .patch(path)
    .set(authHeader(token))
    .set('Accept', 'application/json')
    .send(body as any);
  return {
    status: response.status,
    body: response.body as T,
    headers: response.headers,
  };
}

export async function deleteJson<T = any>(
  path: string,
  token?: string,
): Promise<ApiResponse<T>> {
  const response = await client()
    .delete(path)
    .set(authHeader(token))
    .set('Accept', 'application/json');
  return {
    status: response.status,
    body: response.body as T,
    headers: response.headers,
  };
}

export interface MultipartFile {
  field: string;
  filename: string;
  contentType: string;
  buffer: Buffer;
}

export async function postMultipart<T = any>(
  path: string,
  fields: Record<string, string>,
  files: MultipartFile[],
  token?: string,
): Promise<ApiResponse<T>> {
  let requestBuilder = client()
    .post(path)
    .set(authHeader(token))
    .set('Accept', 'application/json');

  for (const [key, value] of Object.entries(fields)) {
    requestBuilder = requestBuilder.field(key, value);
  }

  for (const file of files) {
    requestBuilder = requestBuilder.attach(file.field, file.buffer, {
      filename: file.filename,
      contentType: file.contentType,
    });
  }

  const response = await requestBuilder;
  return {
    status: response.status,
    body: response.body as T,
    headers: response.headers,
  };
}
