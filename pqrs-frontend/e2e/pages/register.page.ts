import { Locator, Page } from '@playwright/test';

export interface RegisterFormData {
  nombre: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export class RegisterPage {
  readonly nombre: Locator;
  readonly email: Locator;
  readonly password: Locator;
  readonly confirmPassword: Locator;
  readonly submit: Locator;

  constructor(private readonly page: Page) {
    this.nombre = page.getByPlaceholder('Ingresa tu nombre y apellido');
    this.email = page.getByPlaceholder('nombre@correo.com');
    this.password = page.locator('#password');
    this.confirmPassword = page.locator('#confirmPassword');
    this.submit = page.getByRole('button', { name: 'Registrarse' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/register');
  }

  async fill(data: RegisterFormData): Promise<void> {
    await this.nombre.fill(data.nombre);
    await this.email.fill(data.email);
    await this.password.fill(data.password);
    await this.confirmPassword.fill(data.confirmPassword);
  }

  async submitForm(): Promise<void> {
    await this.submit.click();
  }
}
