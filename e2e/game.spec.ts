import { expect, test } from '@playwright/test';

test('loads a visible voxel world', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('game-root')).toBeVisible();
  await expect(page.locator('canvas')).toBeVisible();
  await page.waitForFunction(() => Number(document.body.dataset.loadedChunks ?? '0') > 0);

  const pixelSum = await page.locator('canvas').evaluate((canvas) => {
    const gl =
      canvas.getContext('webgl2', { preserveDrawingBuffer: true }) ??
      canvas.getContext('webgl', { preserveDrawingBuffer: true });
    if (!gl) {
      return 0;
    }

    const pixels = new Uint8Array(4);
    gl.readPixels(
      Math.floor(canvas.width / 2),
      Math.floor(canvas.height / 2),
      1,
      1,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      pixels,
    );
    return pixels[0] + pixels[1] + pixels[2] + pixels[3];
  });

  expect(pixelSum).toBeGreaterThan(0);
});
