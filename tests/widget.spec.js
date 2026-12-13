import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { test, expect } from '@playwright/test';

const artifactPath = '/dist/accessibility.min.js';
let origin;
let server;

test.beforeAll(async () => {
  const artifact = await readFile(new URL('..' + artifactPath, import.meta.url));
  const demo = await readFile(new URL('../examples/index.html', import.meta.url));
  server = createServer((request, response) => {
    if (request.url === artifactPath) {
      response.writeHead(200, { 'Content-Type': 'text/javascript' }).end(artifact);
    } else if (request.url === '/strict') {
      response.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'nonce-widget-test'; require-trusted-types-for 'script'",
      }).end(`<!doctype html><html lang="pt-BR"><title>CSP</title><script nonce="widget-test" src="${artifactPath}" defer></script><p>Teste</p></html>`);
    } else {
      response.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end(demo);
    }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
});

test.afterAll(async () => {
  await new Promise(resolve => server.close(resolve));
});

async function open(page) {
  await page.getByRole('button', { name: 'Preferências de acessibilidade' }).click();
  return page.getByRole('dialog', { name: 'Acessibilidade' });
}

test('inicializa o artefato, ignora carregamento duplicado e dispensa rede externa', async ({ page }) => {
  const requests = [];
  const errors = [];
  page.on('request', request => requests.push(request.url()));
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto(origin + '/examples/index.html');
  expect(await page.evaluate(() => window.AccessibilityWidget.version)).toBe('0.1.0-beta');
  await page.addScriptTag({ url: origin + artifactPath });
  await expect(page.locator('accessibility-widget')).toHaveCount(1);
  await expect(await open(page)).toBeVisible();
  expect(requests.every(url => url.startsWith(origin + '/'))).toBe(true);
  expect(errors).toEqual([]);
});

test('aplica as cinco preferências, inclui conteúdo dinâmico, persiste e restaura', async ({ page }) => {
  await page.goto(origin + '/examples/index.html');
  const sample = page.locator('#sample');
  const original = await sample.getAttribute('style');
  const sizes = await Promise.all([sample, page.locator('h1')].map(el => el.evaluate(node => parseFloat(getComputedStyle(node).fontSize))));
  let panel = await open(page);
  await panel.getByRole('button', { name: 'Aumentar texto' }).click();
  await expect(panel.getByRole('status')).toHaveText('Tamanho do texto: 110%');
  for (const [index, item] of [sample, page.locator('h1')].entries()) {
    const scaled = await item.evaluate(node => parseFloat(getComputedStyle(node).fontSize));
    expect(scaled).toBeCloseTo(sizes[index] * 1.1, 3);
  }
  await panel.getByRole('button', { name: 'Diminuir texto' }).click();
  await panel.getByRole('button', { name: 'Diminuir texto' }).click();
  await expect(panel.getByRole('status')).toHaveText('Tamanho do texto: 90%');
  for (const name of ['Alto contraste', 'Destacar links', 'Reduzir animações']) {
    const control = panel.getByRole('button', { name });
    await control.click();
    await expect(control).toHaveAttribute('aria-pressed', 'true');
  }
  await expect(sample).toHaveCSS('color', 'rgb(255, 255, 255)');
  await expect(page.locator('.motion')).toHaveCSS('animation-iteration-count', '1');
  await page.evaluate(() => {
    const link = document.createElement('a');
    link.href = '#formulario';
    link.textContent = 'Link inserido depois';
    document.querySelector('main').append(link);
    document.querySelector('#sample').style.fontWeight = '700';
  });
  await expect(page.getByRole('link', { name: 'Link inserido depois' })).toHaveCSS('outline-style', 'solid');
  await panel.getByRole('button', { name: 'Destacar links' }).click();
  await expect(page.getByRole('link', { name: 'Link inserido depois' })).toHaveCSS('outline-style', 'none');
  await panel.getByRole('button', { name: 'Destacar links' }).click();
  await panel.getByRole('button', { name: 'Restaurar configurações' }).click();
  await expect(sample).toHaveCSS('color', 'rgb(24, 41, 68)');
  await expect(sample).toHaveCSS('font-weight', '700');
  await expect(page.locator('.motion')).toHaveCSS('animation-iteration-count', 'infinite');
  await panel.getByRole('button', { name: 'Diminuir texto' }).click();
  await panel.getByRole('button', { name: 'Alto contraste' }).click();

  await page.reload();
  panel = await open(page);
  await expect(panel.getByRole('status')).toHaveText('Tamanho do texto: 90%');
  await expect(panel.getByRole('button', { name: 'Alto contraste' })).toHaveAttribute('aria-pressed', 'true');
  await panel.getByRole('button', { name: 'Restaurar configurações' }).click();
  await expect(sample).toHaveAttribute('style', original);
  await expect(panel.getByRole('status')).toHaveText('Configurações restauradas. Tamanho do texto: 100%');
  expect(await sample.evaluate(node => parseFloat(getComputedStyle(node).fontSize))).toBe(sizes[0]);
  expect(await page.evaluate(() => localStorage.getItem('accessibility-widget:preferences'))).toBeNull();
});

test('teclado, foco e rolagem em tela pequena', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 320 });
  await page.goto(origin + '/examples/index.html');
  const trigger = page.getByRole('button', { name: 'Preferências de acessibilidade' });
  const triggerBounds = await trigger.boundingBox();
  expect(triggerBounds.y + triggerBounds.height / 2).toBeCloseTo(160);
  expect(320 - triggerBounds.x - triggerBounds.width).toBeCloseTo(16);
  await trigger.focus();
  await page.keyboard.press('Enter');
  const panel = page.getByRole('dialog');
  await expect(panel.getByRole('button', { name: 'Fechar painel' })).toBeFocused();
  for (const name of ['Diminuir texto', 'Aumentar texto', 'Alto contraste', 'Destacar links', 'Reduzir animações', 'Restaurar configurações']) {
    await page.keyboard.press('Tab');
    await expect(panel.getByRole('button', { name })).toBeFocused();
  }
  const bounds = await panel.boundingBox();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThan(triggerBounds.x);
  expect(bounds.y).toBeGreaterThanOrEqual(0);
  expect(bounds.y + bounds.height).toBeLessThanOrEqual(320);
  expect(await panel.evaluate(node => node.scrollHeight > node.clientHeight)).toBe(true);
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await page.keyboard.press('Space');
  await panel.getByRole('button', { name: 'Fechar painel' }).click();
  await expect(trigger).toBeFocused();
});

test('funciona com localStorage bloqueado', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('Bloqueado', 'SecurityError'); } });
  });
  await page.goto(origin + '/examples/index.html');
  const panel = await open(page);
  await panel.getByRole('button', { name: 'Aumentar texto' }).click();
  await expect(panel.getByRole('status')).toHaveText('Tamanho do texto: 110%');
});

test('funciona com CSP que autoriza a folha via nonce e exige Trusted Types', async ({ page }) => {
  const errors = [];
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto(origin + '/strict');
  const panel = await open(page);
  await panel.getByRole('button', { name: 'Alto contraste' }).click();
  await expect(page.locator('body > p')).toHaveCSS('color', 'rgb(255, 255, 255)');
  await expect(page.getByRole('button', { name: 'Preferências de acessibilidade' })).toHaveCSS('position', 'static');
  await expect(panel).toHaveCSS('position', 'absolute');
  expect(errors).toEqual([]);
});
