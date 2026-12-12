let counter = 0;

export const DEFAULT_PASSWORD = 'E2e@Passw0rd';

export const SEED_USERS = {
  admin: { email: 'admin_master@gmail.com', password: 'Adm1n#2026' },
  supervisor: { email: 'supervisor_pqrs@gmail.com', password: 'Sup3rPqrs!' },
  citizen: { email: 'cliente_portal@gmail.com', password: 'Cl13nte$Web' },
} as const;

export function uniqueSuffix(): string {
  counter += 1;
  return `${Date.now()}-${process.pid}-${counter}`;
}

export function uniqueEmail(prefix = 'e2e'): string {
  return `${prefix}.${uniqueSuffix()}@e2e.local`;
}

export function uniqueTitle(prefix = 'PQRS E2E'): string {
  return `${prefix} ${uniqueSuffix()}`;
}

export function validDescription(): string {
  return (
    'Descripción de prueba end-to-end con la longitud suficiente ' +
    'para superar las validaciones del formulario de PQRS.'
  );
}
