import request from 'supertest';
import { API_BASE_URL, get, postJson } from './helpers/api';
import {
  DEFAULT_PASSWORD,
  uniqueEmail,
} from './helpers/data';
import { registerUser } from './helpers/auth';

describe('E2E Auth (HTTP)', () => {
  it('BE-01 registra un usuario nuevo y evita exponer datos sensibles', async () => {
    const email = uniqueEmail('register');

    const response = await postJson('/auth/register', {
      nombre: 'Usuario Registro',
      email,
      password: DEFAULT_PASSWORD,
      confirmPassword: DEFAULT_PASSWORD,
    });

    expect(response.status).toBe(201);
    expect(response.body.accessToken).toEqual(expect.any(String));
    expect(response.body.user).toMatchObject({
      email,
      rol: 'usuario',
      isActive: true,
    });
    expect(response.body.user.passwordHash).toBeUndefined();
    expect(response.body.user.refreshTokenHash).toBeUndefined();
    expect(response.headers['set-cookie']).toBeUndefined();
  });

  it('BE-02 rechaza el registro cuando el correo ya existe', async () => {
    const session = await registerUser();

    const response = await postJson('/auth/register', {
      nombre: 'Usuario Duplicado',
      email: session.email,
      password: DEFAULT_PASSWORD,
      confirmPassword: DEFAULT_PASSWORD,
    });

    expect(response.status).toBe(409);
  });

  it('BE-03 inicia sesión, entrega access token y cookie de refresh', async () => {
    const session = await registerUser();

    const response = await postJson<{
      accessToken: string;
      user: { email: string };
    }>('/auth/login', {
      email: session.email,
      password: session.password,
    });

    expect(response.status).toBe(200);
    expect(response.body.accessToken).toEqual(expect.any(String));
    expect(response.body.user.email).toBe(session.email);

    const cookies = response.headers['set-cookie'] as unknown as string[];
    expect(cookies.join(';')).toContain('refreshToken=');
  });

  it('BE-04 rechaza credenciales inválidas', async () => {
    const session = await registerUser();

    const response = await postJson('/auth/login', {
      email: session.email,
      password: 'Incorrecta#123',
    });

    expect(response.status).toBe(401);
  });

  it('BE-04b bloquea la cuenta tras cinco intentos fallidos', async () => {
    const session = await registerUser();

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const failed = await postJson('/auth/login', {
        email: session.email,
        password: `Incorrecta#${attempt}`,
      });
      expect(failed.status).toBe(401);
    }

    const locked = await postJson('/auth/login', {
      email: session.email,
      password: session.password,
    });

    expect(locked.status).toBe(401);
    expect(JSON.stringify(locked.body)).toContain('bloqueada');
  });

  it('BE-05 renueva el access token con la cookie de refresh', async () => {
    const session = await registerUser();
    const agent = request.agent(API_BASE_URL as any);

    const login = await agent.post('/auth/login').send({
      email: session.email,
      password: session.password,
    });
    expect(login.status).toBe(200);

    const refresh = await agent.post('/auth/refresh').send({});

    expect(refresh.status).toBe(200);
    expect(refresh.body.accessToken).toEqual(expect.any(String));
  });

  it('BE-05b rechaza el refresh sin cookie', async () => {
    const response = await postJson('/auth/refresh', {});

    expect(response.status).toBe(401);
  });

  it('BE-06 protege /auth/me y devuelve el usuario autenticado', async () => {
    const session = await registerUser();

    const unauthorized = await get('/auth/me');
    expect(unauthorized.status).toBe(401);

    const authorized = await get<{ id: string; email: string }>(
      '/auth/me',
      session.accessToken,
    );
    expect(authorized.status).toBe(200);
    expect(authorized.body.id).toBe(session.user.id);
    expect(authorized.body.email).toBe(session.email);
  });
});
