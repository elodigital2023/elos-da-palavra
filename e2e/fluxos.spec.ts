import { expect, test, type Page } from '@playwright/test';

// Falha o teste se houver erro no console ou na página.
function watchErrors(page: Page) {
  const errs: string[] = [];
  page.on('pageerror', (e) => errs.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  return errs;
}

test('1. Entrada: ler sem login, escolhendo livro e capítulo', async ({ page }) => {
  const errs = watchErrors(page);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Elos da Palavra', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /Começar a ler/ })).toBeVisible();
  await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Livros' }).click();
  await page.getByTestId('livro-JOH').click();
  await page.getByRole('link', { name: 'João capítulo 3' }).click();
  await expect(page.getByRole('heading', { name: /João\s*3/ })).toBeVisible();
  await expect(page.getByTestId('verso-16')).toContainText('Porque Deus amou');
  expect(errs).toEqual([]);
});

test('1b. Home: começar a ler em até dois cliques', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Começar a ler' }).click();
  await expect(page.getByTestId('verso-1')).toContainText('No princípio criou Deus');
});

test('2. Conexões: Hebreus 7 → mapa → Gênesis 14 → volta ao mapa', async ({ page }) => {
  const errs = watchErrors(page);
  await page.goto('/#ler-HEB-7');
  await page.getByTestId('verso-1').click();
  await page.getByRole('button', { name: /Explorar conexões \(14\)/ }).click();
  await expect(page.getByRole('heading', { name: 'Conexões de Hebreus 7:1' })).toBeVisible();
  await page.getByTestId('no-GEN.14.18-GEN.14.20').click();
  await expect(page.getByRole('heading', { name: 'Gênesis 14:18-20' })).toBeVisible();
  await expect(page.locator('.conn-panel')).toContainText('Melquisedeque, rei de Salém');
  await page.getByRole('link', { name: 'Ler passagem' }).click();
  await expect(page.getByRole('heading', { name: /Gênesis\s*14/ })).toBeVisible();
  await expect(page.getByTestId('verso-18')).toHaveClass(/hl/);
  await expect(page.getByTestId('verso-20')).toHaveClass(/hl/);
  await page.getByRole('link', { name: '← Voltar ao mapa' }).click();
  await expect(page.getByRole('heading', { name: 'Conexões de Hebreus 7:1' })).toBeVisible();
  expect(errs).toEqual([]);
});

test('2b. Mapa: explorar a partir de outra passagem, expandir e voltar à origem', async ({ page }) => {
  await page.goto('/#mapa-HEB-7-1');
  await expect(page.locator('.map .node:not(.center)')).toHaveCount(5);
  await page.getByRole('button', { name: 'Mostrar mais' }).click();
  await expect(page.locator('.map .node:not(.center)')).toHaveCount(10);
  await page.getByTestId('no-HEB.6.20').click();
  await page.getByRole('button', { name: 'Explorar a partir daqui' }).click();
  await expect(page.getByRole('heading', { name: 'Conexões de Hebreus 6:20' })).toBeVisible();
  await expect(page.locator('.trail')).toContainText('Hb 7:1');
  await page.getByRole('button', { name: /Voltar ao início/ }).click();
  await expect(page.getByRole('heading', { name: 'Conexões de Hebreus 7:1' })).toBeVisible();
});

test('2c. Lista alternativa ao mapa funciona', async ({ page }) => {
  await page.goto('/#mapa-HEB-7-1');
  await page.getByRole('tab', { name: 'Lista' }).click();
  await page.getByTestId('item-GEN.14.18-GEN.14.20').click();
  await expect(page.getByRole('heading', { name: 'Gênesis 14:18-20' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ler passagem' })).toHaveAttribute('href', '#ler-GEN-14-18-20');
});

test('3. Favoritos: persistem depois de atualizar', async ({ page }) => {
  await page.goto('/#ler-JOH-3');
  await page.getByTestId('verso-16').click();
  await page.getByRole('button', { name: '☆ Favoritar' }).click();
  await expect(page.getByRole('button', { name: '★ Favorito' })).toBeVisible();
  await page.reload();
  await page.goto('/#favoritos');
  await expect(page.locator('#favoritos')).toContainText('João 3:16');
  await expect(page.getByTestId('conquista-primeiro-favorito')).toHaveAttribute('data-unlocked', 'sim');
  await page.getByRole('button', { name: 'Remover João 3:16 dos favoritos' }).click();
  await expect(page.locator('#favoritos')).not.toContainText('João 3:16');
});

test('4. Continuidade: última leitura é recuperada ao reabrir', async ({ page, context }) => {
  await page.goto('/#ler-ROM-8');
  await page.getByTestId('verso-28').click();
  await page.waitForTimeout(300);
  await page.close();
  const p2 = await context.newPage();
  await p2.goto('/');
  await expect(p2.getByRole('link', { name: 'Continuar a ler' })).toBeVisible();
  await expect(p2.getByText('Você parou em Romanos 8:28.')).toBeVisible();
  await p2.getByRole('link', { name: 'Continuar a ler' }).click();
  await expect(p2.getByRole('heading', { name: /Romanos\s*8/ })).toBeVisible();
});

test('5. Gamificação: sessão e conexão contam uma vez, sem duplicar após atualizar', async ({ page }) => {
  await page.goto('/#ler-HEB-7');
  await expect(page.getByTestId('verso-1')).toBeVisible();
  await page.goto('/#mapa-HEB-7-1');
  await page.getByTestId('no-GEN.14.18-GEN.14.20').click();
  await page.getByTestId('no-GEN.14.18-GEN.14.20').click();
  await page.getByTestId('no-GEN.14.18-GEN.14.20').click();
  await page.goto('/#progresso');
  await expect(page.getByTestId('connections')).toHaveText('1');
  await expect(page.getByTestId('sessions')).toHaveText('1');
  await expect(page.getByTestId('streak')).toHaveText('1');
  await expect(page.getByTestId('conquista-primeira-leitura')).toHaveAttribute('data-unlocked', 'sim');
  await expect(page.getByTestId('conquista-primeira-conexao')).toHaveAttribute('data-unlocked', 'sim');
  await page.reload();
  await expect(page.getByTestId('connections')).toHaveText('1');
  await expect(page.getByTestId('sessions')).toHaveText('1');
  await expect(page.locator('[data-unlocked="sim"]')).toHaveCount(2);
});

test('5b. Descoberta do dia abre e leva ao leitor', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Descobrir' }).click();
  await expect(page.getByText('Passagens relacionadas')).toBeVisible();
  await page.getByRole('link', { name: 'Ler no contexto' }).click();
  await expect(page.locator('.verse.hl').first()).toBeVisible();
  await page.goto('/#progresso');
  await expect(page.getByTestId('conquista-primeira-descoberta')).toHaveAttribute('data-unlocked', 'sim');
});

test('6. Responsividade: nada vaza da largura da tela', async ({ page }) => {
  for (const h of ['#inicio', '#livros', '#ler-PSA-119', '#mapa-JOH-3-16', '#progresso', '#descoberta-melquisedeque', '#sobre']) {
    await page.goto('/' + h);
    await page.waitForTimeout(400);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(over, h).toBeLessThanOrEqual(0);
  }
});

test('7. PWA: manifesto, ícones e uso offline do que já foi aberto', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium');
  const res = await page.request.get('/manifest.webmanifest');
  expect(res.ok()).toBe(true);
  const man = await res.json();
  expect(man.name).toBe('Elos da Palavra');
  for (const i of man.icons) expect((await page.request.get('/' + i.src)).ok()).toBe(true);
  await page.goto('/#ler-PSA-23');
  await expect(page.getByTestId('verso-1')).toBeVisible();
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload(); // agora sob controle do service worker
  await expect(page.getByTestId('verso-1')).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByTestId('verso-1')).toContainText('SENHOR');
  await context.setOffline(false);
});

test('8. Referência inexistente é tratada com mensagem, sem quebrar', async ({ page }) => {
  const errs = watchErrors(page);
  await page.goto('/#ler-JUD-5');
  await expect(page.getByText('Este capítulo não existe em Judas.')).toBeVisible();
  await page.goto('/#ler-XYZ-1');
  await expect(page.getByRole('heading', { name: 'Livros' })).toBeVisible();
  expect(errs.filter((e) => !/404/.test(e))).toEqual([]);
});

test('9. Regressão do QA: mapa cheio no celular, painel visível, passagens inexistentes, Esc e voltar ao mapa', async ({ page }) => {
  await page.goto('/#mapa-JOH-3-16');
  await page.getByRole('button', { name: 'Mostrar mais' }).click();
  await page.getByRole('button', { name: 'Mostrar mais' }).click();
  const nodes = page.locator('.map .node:not(.center)');
  const n = await nodes.count();
  expect(n).toBeGreaterThan(10);
  // cada nó, tocado no próprio círculo, seleciona ele mesmo (sem áreas sobrepostas)
  for (let i = 0; i < n; i++) {
    const node = nodes.nth(i);
    const label = await node.getAttribute('aria-label');
    await node.locator('circle').scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, 0));
    const box = await node.locator('circle').boundingBox();
    await page.mouse.click(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await expect(page.locator('.conn-panel h2')).toHaveText(label!.split(',')[0]);
    await expect(page.locator('.conn-panel')).toBeInViewport();
  }
  await page.goto('/#mapa-GEN-99-1');
  await expect(page.getByText('Esta passagem não existe.')).toBeVisible();
  await page.goto('/#mapa-GEN-1-99');
  await expect(page.getByText('Esta passagem não existe.')).toBeVisible();
  await page.goto('/#ler-HEB-7-99');
  await expect(page.getByText('o versículo 99 não existe')).toBeVisible();
  // Esc fecha o painel de ações
  await page.goto('/#ler-HEB-7');
  await page.getByTestId('verso-3').click();
  await expect(page.locator('.sheet')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.sheet')).toHaveCount(0);
  // "Voltar ao mapa" só no capítulo aberto pelo mapa
  await page.goto('/#mapa-HEB-7-1');
  await page.getByTestId('no-GEN.14.18-GEN.14.20').click();
  await page.getByRole('link', { name: 'Ler passagem' }).click();
  await expect(page.getByRole('link', { name: '← Voltar ao mapa' })).toBeVisible();
  await expect(page.locator('.sheet')).toHaveCount(0);
  await page.goto('/#ler-GEN-15');
  await expect(page.getByRole('link', { name: '← Voltar ao mapa' })).toHaveCount(0);
});

test('10. Dado salvo estragado não deixa o app em branco', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('elos-da-palavra:progress-backup', JSON.stringify({ lastReading: { book: 'XXX', chapter: 1, at: 1 }, favorites: [{ key: 'ZZZ.1.1', at: 1 }], savedAt: Date.now() + 1e9 })));
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Elos da Palavra', exact: true })).toBeVisible();
  await page.goto('/#progresso');
  await expect(page.getByRole('heading', { name: 'Meu progresso' })).toBeVisible();
});

test('11. Landing: arcos por livro, painel do livro e ajuda para instalar', async ({ page }) => {
  const errs = watchErrors(page);
  await page.goto('/');
  await expect(page.locator('.arcs-box svg path.arc').first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Por que o Elos da Palavra existe' })).toBeVisible();
  await page.selectOption('#livro-arcos', 'HEB');
  await expect(page.locator('.arcs-panel')).toContainText('Hebreus tem');
  await expect(page.locator('.arcs-panel li').first()).toContainText('Salmos');
  // tocar no gráfico escolhe o livro mais próximo
  const box = await page.locator('.arcs-box svg').boundingBox();
  await page.mouse.click(box!.x + 8, box!.y + box!.height - 24);
  await expect(page.locator('.arcs-panel')).toContainText('Gênesis tem');
  await page.getByRole('link', { name: 'Ler Gênesis' }).click();
  await expect(page.getByRole('heading', { name: 'Gênesis' })).toBeVisible();
  await page.goto('/');
  await page.getByRole('button', { name: 'Instalar no celular' }).click();
  await expect(page.locator('.install-help')).toContainText('Adicionar à Tela de Início');
  expect(errs).toEqual([]);
});
