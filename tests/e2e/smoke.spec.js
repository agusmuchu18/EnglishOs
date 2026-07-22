import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

test.beforeEach(async ({ page }) => {
  await page.goto('/#/home');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('navega por las cinco áreas y cabe en móvil', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Volvé justo a tiempo.' })).toBeVisible();
  for (const label of ['Aprender', 'Practicar', 'Biblioteca', 'Progreso', 'Inicio']) {
    await page.getByRole('link', { name: label, exact: true }).click();
    await expect(page.locator('main')).toBeVisible();
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});

test('completa una review con cuatro evaluaciones', async ({ page }) => {
  await page.getByRole('link', { name: /Continuar/ }).click();
  await page.getByRole('button', { name: 'Revelar respuesta' }).click();
  await expect(page.getByRole('button', { name: /Otra vez/ })).toBeVisible();
  await page.getByRole('button', { name: /Bien/ }).click();
  await expect(page.getByText(/2 \/ /)).toBeVisible();
});

test('crea una tarjeta y la muestra en Kanban', async ({ page }) => {
  await page.goto('/#/library');
  await page.getByRole('button', { name: '+ Nueva tarjeta' }).click();
  await page.getByLabel('Frente').fill('make progress');
  await page.getByLabel('Reverso').fill('progresar');
  await page.getByLabel('Añadir multimedia').setInputFiles({
    name: 'icon-192.png',
    mimeType: 'image/png',
    buffer: await readFile(path.resolve('public/icons/icon-192.png')),
  });
  await page.getByRole('button', { name: 'Crear tarjeta' }).click();
  await expect(page.getByText('Tarjeta creada.')).toBeVisible();
  await page.getByRole('button', { name: /make progress/ }).click();
  await expect(page.getByRole('img', { name: /make progress/ })).toBeVisible();
});

test('valida e importa el JSON de ejemplo en dos pasos', async ({ page }) => {
  await page.goto('/#/library');
  await page.getByRole('button', { name: 'Importar JSON' }).click();
  await page.getByLabel('Archivo JSON').setInputFiles({
    name: 'cards-example.json',
    mimeType: 'application/json',
    buffer: await readFile(path.resolve('examples/cards-example.json')),
  });
  await page.getByRole('button', { name: 'Analizar archivo' }).click();
  await expect(page.getByText('JSON válido')).toBeVisible();
  await page.getByRole('button', { name: 'Confirmar importación' }).click();
  await expect(page.getByText('English for travel')).toBeVisible();
});

test('presenta estado offline y no deja la vista en blanco', async ({ page }) => {
  await page.evaluate(() => window.dispatchEvent(new Event('offline')));
  await expect(page.getByText('Sin conexión.')).toBeVisible();
  await expect(page.locator('main')).toBeVisible();
});

test('completa alta local y onboarding sin asistencia', async ({ page }) => {
  await page.goto('/#/auth?mode=signup');
  await page.getByLabel('Nombre visible').fill('Lucía');
  await page.getByRole('button', { name: 'Crear cuenta y configurar' }).click();
  await expect(page.getByRole('heading', { name: 'Una rutina que se adapta a tu vida.' })).toBeVisible();
  await page.getByLabel('Objetivo principal').selectOption('travel');
  await page.getByLabel('Nivel estimado').selectOption('A2');
  await page.getByRole('button', { name: 'Guardar perfil y empezar' }).click();
  await expect(page.getByRole('heading', { name: 'Volvé justo a tiempo.' })).toBeVisible();
});

test('no tiene violaciones críticas de accesibilidad en Inicio', async ({ page }) => {
  const results = await new AxeBuilder({ page }).analyze();
  const critical = results.violations.filter((violation) => violation.impact === 'critical');
  expect(critical).toEqual([]);
});
