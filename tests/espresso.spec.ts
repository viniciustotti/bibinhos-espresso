import { expect, test } from '@playwright/test';

test.describe("Bibinho's Espresso PWA", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('renders home with seed bean, all 6 drinks, single main landmark, and zero horizontal scroll', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: "Bibinho's Espresso" })).toBeVisible();
    await expect(page.locator('main')).toHaveCount(1);
    await expect(page.getByTestId('active-bean-name')).toHaveText('Grão Exemplo');
    await expect(page.getByTestId('active-bean-grind')).toHaveText('2.5');

    for (const drink of [
      'Flat White',
      'Espresso Duplo',
      'Cortado',
      'Latte',
      'Long Black',
      'Iced Latte',
    ]) {
      await expect(page.getByText(drink, { exact: true })).toBeVisible();
    }

    // Check zero horizontal scroll on all 4 tabs
    for (const tab of ['Preparar', 'Meus Grãos', 'Ajustar', 'Setup']) {
      await page.getByRole('navigation').getByRole('button', { name: tab, exact: true }).click();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
      );
      expect(overflow).toBe(false);
    }
  });

  test('runs guided brew checklist, changes timer colors by zone, and carries time into Dial-in', async ({
    page,
  }) => {
    await page.clock.install();
    await page.goto('/');

    await page.getByRole('button', { name: /Flat White/ }).click();
    await expect(page.getByRole('heading', { name: 'Flat White' })).toBeVisible();
    await expect(page.getByTestId('brew-grind-value')).toHaveText('2.5');

    // Toggle first checklist step
    const firstStep = page.getByRole('button', { name: /Passe água quente no grupo/ });
    await firstStep.click();
    await expect(firstStep).toHaveAttribute('aria-pressed', 'true');

    // Timer starts in 'early' (<25s), transitions to 'ideal' (25-32s), then 'over' (>32s)
    const timerBtn = page.getByTestId('brew-timer-button');
    await expect(timerBtn).toHaveAttribute('data-timer-zone', 'early');

    await timerBtn.click();
    await page.clock.runFor(27_000);
    await expect(timerBtn).toHaveAttribute('data-timer-zone', 'ideal');

    await page.clock.runFor(7_000);
    await expect(timerBtn).toHaveAttribute('data-timer-zone', 'over');

    // Pause and send directly to Dial-in assistant
    await timerBtn.click();
    await page.getByRole('button', { name: 'Avaliar e Ajustar Extração' }).click();

    await expect(page.getByRole('heading', { name: 'Ajustar Extração (Dial-in)' })).toBeVisible();
    await expect(page.getByLabel('1. Tempo (segundos)')).toHaveValue('34');
  });

  test('creates a new bean with calculated starting grind, adjusts it, and persists after reload', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Meus Grãos' }).click();

    await page.getByRole('button', { name: 'Novo Grão' }).click();
    await page.getByLabel('Nome do café').fill('Catuaí Amarelo');
    await page.getByLabel('Torrefação').fill('Moka Clube');
    await page.getByRole('button', { name: /Clara/ }).click();

    // Zero point 0.5 + 1.5 (clara) = 2.0
    await expect(page.getByTestId('new-bean-grind-preview')).toHaveText('2.0');
    await page.getByRole('button', { name: 'Salvar grão e ativar' }).click();

    await expect(page.getByTestId('beans-active-grind')).toHaveText('2.0');
    await page.getByRole('button', { name: 'Ajustar moagem em +0.5' }).click();
    await expect(page.getByTestId('beans-active-grind')).toHaveText('2.5');

    await page.reload();
    await expect(page.getByTestId('active-bean-name')).toHaveText('Catuaí Amarelo');
    await expect(page.getByTestId('active-bean-grind')).toHaveText('2.5');
  });

  test('evaluates dial-in rules and updates active bean grind in storage', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('navigation').getByRole('button', { name: 'Ajustar', exact: true }).click();

    // Subextraído (tempo < 25s) -> -0.5 (2.5 -> 2.0)
    await page.getByLabel('1. Tempo (segundos)').fill('20');
    await page.getByRole('button', { name: /Azedo \/ Ralo/ }).click();
    await expect(page.getByTestId('dialin-recommendation')).toContainText('Subextraído');
    await expect(page.getByTestId('dialin-suggested-grind')).toContainText('2.0');

    // Canalização (azedo e amargo) -> mantém 2.5
    await page.getByRole('button', { name: /Azedo e Amargo juntos/ }).click();
    await expect(page.getByTestId('dialin-recommendation')).toContainText('canalização');

    // Volta para subextraído e aplica no grão
    await page.getByRole('button', { name: /Azedo \/ Ralo/ }).click();
    await page.getByRole('button', { name: /Atualizar moagem para 2\.0/ }).click();

    await expect(page.getByText('Últimas extrações (Grão Exemplo)')).toBeVisible();
    await page.getByRole('button', { name: 'Preparar' }).click();
    await expect(page.getByTestId('active-bean-grind')).toHaveText('2.0');
  });

  test('updates equipment zero point, validates backup import errors, and serves PWA assets', async ({
    page,
    request,
  }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Setup' }).click();

    await expect(page.getByTestId('setup-zero-point')).toHaveText('0.5');
    await page.getByRole('button', { name: 'Ajustar zero real em +0.5' }).click();
    await expect(page.getByTestId('setup-zero-point')).toHaveText('1.0');
    await page.getByRole('button', { name: 'Salvar setup' }).click();

    // Invalid JSON backup upload shows an alert without erasing the saved setup
    await page.getByLabel('Selecionar arquivo de backup JSON').setInputFiles({
      name: 'bad.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{invalid'),
    });
    await expect(page.locator('main').getByRole('alert')).toContainText('Arquivo JSON inválido');
    await expect(page.getByTestId('setup-zero-point')).toHaveText('1.0');

    // Check PWA manifest, icons, and service worker HTTP 200
    const manifestRes = await request.get('/manifest.json');
    expect(manifestRes.status()).toBe(200);
    const manifest = await manifestRes.json();
    expect(manifest.name).toBe("Bibinho's Espresso");
    expect(manifest.short_name).toBe("Bibinho's");
    expect(manifest.display).toBe('standalone');
    expect(manifest.background_color).toBe('#FAF8F5');
    expect(manifest.theme_color).toBe('#1C1917');

    expect((await request.get('/sw.js')).status()).toBe(200);
    expect((await request.get('/icons/icon-192.png')).status()).toBe(200);
    expect((await request.get('/icons/icon-512.png')).status()).toBe(200);
  });
});
