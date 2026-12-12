import { Page } from '@playwright/test';
import { LoginPage } from '../pages/login.page';

export interface Credentials {
  email: string;
  password: string;
}

export async function loginAs(page: Page, credentials: Credentials): Promise<void> {
  const login = new LoginPage(page);
  await login.goto();
  await login.login(credentials.email, credentials.password);
  await page.waitForURL(/\/(dashboard|pqrs)(\/|$)/);
}

export async function logout(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Cerrar sesión' }).click();
  await page.waitForURL(/\/login(\?|$)/);
}
