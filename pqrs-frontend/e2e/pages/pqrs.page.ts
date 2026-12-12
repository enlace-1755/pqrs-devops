import { Locator, Page } from '@playwright/test';
import type { FilePayload } from '../utils/api';

export interface CreatePqrsFormData {
  tipo?: string;
  prioridad?: string;
  titulo: string;
  descripcion: string;
}

export class PqrsListPage {
  readonly heading: Locator;
  readonly statusFilter: Locator;
  readonly createLink: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Mis PQRS' });
    this.statusFilter = page.locator('#userFilterStatus');
    this.createLink = page.getByRole('link', { name: 'Registrar PQRS' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/pqrs');
  }

  card(title: string): Locator {
    return this.page.locator('app-pqrs-card').filter({ hasText: title });
  }

  async openCard(title: string): Promise<void> {
    await this.card(title).click();
  }

  async filterByStatus(status: string): Promise<void> {
    await this.statusFilter.selectOption(status);
  }
}

export class CreatePqrsPage {
  readonly tipo: Locator;
  readonly prioridad: Locator;
  readonly titulo: Locator;
  readonly descripcion: Locator;
  readonly fileInput: Locator;
  readonly submit: Locator;

  constructor(private readonly page: Page) {
    this.tipo = page.locator('#tipo');
    this.prioridad = page.locator('#prioridad');
    this.titulo = page.locator('#titulo');
    this.descripcion = page.locator('#descripcion');
    this.fileInput = page.locator('input[type="file"]');
    this.submit = page.getByRole('button', { name: 'Enviar solicitud' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/pqrs/crear');
  }

  async fill(data: CreatePqrsFormData): Promise<void> {
    if (data.tipo) {
      await this.tipo.selectOption(data.tipo);
    }
    if (data.prioridad) {
      await this.prioridad.selectOption(data.prioridad);
    }
    await this.titulo.fill(data.titulo);
    await this.descripcion.fill(data.descripcion);
  }

  async attach(file: FilePayload): Promise<void> {
    await this.fileInput.setInputFiles(file);
  }

  async submitForm(): Promise<void> {
    await this.submit.click();
  }
}

export class PqrsDetailPage {
  readonly title: Locator;
  readonly replyBox: Locator;
  readonly sendReply: Locator;
  readonly chatThread: Locator;

  constructor(private readonly page: Page) {
    this.title = page.locator('.pqrs-title');
    this.replyBox = page.getByPlaceholder(
      'Redacta la respuesta que deseas agregar a esta solicitud...',
    );
    this.sendReply = page.getByRole('button', { name: 'Enviar Respuesta' });
    this.chatThread = page.locator('.chat-thread-container');
  }

  async goto(pqrsId: string): Promise<void> {
    await this.page.goto(`/pqrs/${pqrsId}`);
  }

  async reply(contenido: string): Promise<void> {
    await this.replyBox.fill(contenido);
    await this.sendReply.click();
  }
}
