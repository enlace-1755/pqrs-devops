import { get } from './helpers/api';
import { loginSeedUser, registerUser } from './helpers/auth';

describe('E2E RBAC (HTTP)', () => {
  let adminToken: string;
  let supervisorToken: string;
  let citizenToken: string;

  beforeAll(async () => {
    adminToken = (await loginSeedUser('admin')).accessToken;
    supervisorToken = (await loginSeedUser('supervisor')).accessToken;
    citizenToken = (await registerUser()).accessToken;
  });

  it('BE-07 impide que un usuario normal liste usuarios', async () => {
    const response = await get('/users', citizenToken);

    expect(response.status).toBe(403);
  });

  it('BE-08 permite al admin listar usuarios sin exponer hashes', async () => {
    const response = await get<
      Array<{ email: string; passwordHash?: string; refreshTokenHash?: string }>
    >('/users', adminToken);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
    expect(response.body.length).toBeGreaterThan(0);
    const admin = response.body.find(
      (user) => user.email === 'admin_master@gmail.com',
    );
    expect(admin).toBeDefined();
    expect(admin?.passwordHash).toBeUndefined();
    expect(admin?.refreshTokenHash).toBeUndefined();
  });

  it('BE-09 restringe /dashboard/stats al rol admin', async () => {
    const admin = await get('/dashboard/stats', adminToken);
    expect(admin.status).toBe(200);

    const supervisor = await get('/dashboard/stats', supervisorToken);
    expect(supervisor.status).toBe(403);

    const citizen = await get('/dashboard/stats', citizenToken);
    expect(citizen.status).toBe(403);
  });

  it('BE-10 permite estadísticas de PQRS a admin y supervisor, no a usuario', async () => {
    const admin = await get('/pqrs/stats', adminToken);
    expect(admin.status).toBe(200);

    const supervisor = await get('/pqrs/stats', supervisorToken);
    expect(supervisor.status).toBe(200);

    const citizen = await get('/pqrs/stats', citizenToken);
    expect(citizen.status).toBe(403);
  });
});
