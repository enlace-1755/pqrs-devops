import type { ApiResponse } from './api';
import { assertStatus, postJson } from './api';
import {
  DEFAULT_PASSWORD,
  SEED_USERS,
  uniqueEmail,
} from './data';

export interface AuthUser {
  id: string;
  nombre: string;
  email: string;
  rol: 'admin' | 'supervisor' | 'usuario';
  isActive: boolean;
}

export interface Session {
  email: string;
  password: string;
  user: AuthUser;
  accessToken: string;
}

export interface RegisterOverrides {
  nombre?: string;
  email?: string;
  password?: string;
  rol?: AuthUser['rol'];
}

export async function registerUser(
  overrides: RegisterOverrides = {},
): Promise<Session> {
  const email = overrides.email ?? uniqueEmail();
  const password = overrides.password ?? DEFAULT_PASSWORD;
  const nombre = overrides.nombre ?? 'Prueba End To End';

  const response: ApiResponse<{ user: AuthUser; accessToken: string }> =
    await postJson('/auth/register', {
      nombre,
      email,
      password,
      confirmPassword: password,
    });

  assertStatus(response, 201);

  return {
    email,
    password,
    user: response.body.user,
    accessToken: response.body.accessToken,
  };
}

export async function loginUser(
  email: string,
  password: string,
): Promise<Session> {
  const response: ApiResponse<{ user: AuthUser; accessToken: string }> =
    await postJson('/auth/login', { email, password });

  assertStatus(response, 200);

  return {
    email,
    password,
    user: response.body.user,
    accessToken: response.body.accessToken,
  };
}

export async function loginSeedUser(
  role: keyof typeof SEED_USERS,
): Promise<Session> {
  const credentials = SEED_USERS[role];
  return loginUser(credentials.email, credentials.password);
}

export async function loginAdmin(): Promise<Session> {
  return loginSeedUser('admin');
}
