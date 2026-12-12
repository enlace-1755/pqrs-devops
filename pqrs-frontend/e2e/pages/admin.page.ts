import { Locator, Page } from '@playwright/test';

export interface AdminUserFormData {
  nombre: string;
  email: string;
  password: string;
  rol?: 'usuario' | 'supervisor' | 'admin';
}

export class AdminPage {
  readonly tabs: Locator;

  constructor(private readonly page: Page) {
    this.tabs = page.locator('.admin-tab');
  }

  async goto(): Promise<void> {
    await this.page.goto('/admin');
  }

  async openTab(name: 'Dashboard' | 'PQRS' | 'Usuarios'): Promise<void> {
    await this.tabs.filter({ hasText: name }).click();
  }

  pqrsRow(title: string): Locator {
    return this.page
      .locator('.table-container table.admin-table tbody tr')
      .filter({ hasText: title });
  }

  async openPqrs(title: string): Promise<void> {
    await this.pqrsRow(title).getByTitle('Ver detalle').click();
  }

  async changeStatus(status: string): Promise<void> {
    await this.page.locator('.status-change-section select').selectOption(status);
  }

  userRow(email: string): Locator {
    return this.page
      .locator('.admin-users-container table.admin-table tbody tr')
      .filter({ hasText: email });
  }

  async createUser(data: AdminUserFormData): Promise<void> {
    await this.page
      .locator('.admin-users-container .admin-header')
      .getByRole('button', { name: 'Crear Usuario' })
      .click();

    const modal = this.page.locator('.modal-content');
    await modal.getByPlaceholder('Nombre completo').fill(data.nombre);
    await modal.getByPlaceholder('correo@ejemplo.com').fill(data.email);
    await modal.locator('select').selectOption(data.rol ?? 'usuario');
    await modal
      .getByPlaceholder('Mínimo 6 caracteres')
      .fill(data.password);
    await modal.getByRole('button', { name: 'Crear Usuario' }).click();
  }
}
