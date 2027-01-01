import { expect, test, type Page } from '@playwright/test'
import { onboard, seedDb } from './helpers'

/** 把默认花园的草地全铺满石头，背包里再放一座喷泉和一块石头 */
async function fillGarden(page: Page) {
  const placed = []
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 12; x++) {
      const house = x < 3 && y < 3
      const bed = x >= 3 && x < 6 && y >= 4 && y < 6
      if (!house && !bed) placed.push({ id: `r${x}-${y}`, scene: 'outdoor', layer: 'ground', catalogId: 'out-rock', x, y, flipped: false })
    }
  await seedDb(page, { placed, inventory: [{ id: 'f', catalogId: 'out-fountain', count: 1 }] })
  // 摆了这么多东西会解锁奖励，先把提示都收下
  const notice = page.getByRole('dialog')
  await expect(notice).toBeVisible()
  await expect(async () => {
    if (await notice.count()) await notice.getByRole('button').last().click({ timeout: 1000 })
    await page.waitForTimeout(700)
    expect(await notice.count()).toBe(0)
  }).toPass()
}
const fountain = (page: Page) => page.locator('.tray-item', { hasText: '喷泉' })
const ask = (page: Page) => page.getByRole('dialog').filter({ hasText: '花园摆满啦' })

test('摆满了才问要不要变大：先不用就保持原样，变大以后能摆，刷新还在', async ({ page }) => {
  await onboard(page)
  await fillGarden(page)
  await page.getByRole('button', { name: /装扮/ }).tap()
  await expect(ask(page)).toHaveCount(0)
  await fountain(page).tap()
  await ask(page).getByRole('button', { name: '先不用' }).tap()
  await expect(ask(page)).toHaveCount(0)
  await expect(page.locator('.place-cell')).toHaveCount(0)

  await fountain(page).tap()
  await ask(page).getByRole('button', { name: '变大' }).tap()
  await expect(page.locator('.place-cell')).toHaveCount(16 * 12)
  await page.getByRole('button', { name: '第 10 行第 5 格' }).tap()
  await expect(page.locator('[data-item="out-fountain"]')).toHaveAttribute('data-y', '9')
  await expect(page.locator('[data-item="out-rock"][data-x="0"][data-y="7"]')).toHaveCount(1)
  await page.reload()
  await expect(page.locator('[data-item="out-fountain"]')).toHaveAttribute('data-y', '9')
})

test('还有地方时不问', async ({ page }) => {
  await onboard(page)
  await seedDb(page, { inventory: [{ id: 'f', catalogId: 'out-fountain', count: 1 }] })
  await page.getByRole('button', { name: /装扮/ }).tap()
  await fountain(page).tap()
  await expect(page.locator('.place-cell.can').first()).toBeVisible()
  await expect(ask(page)).toHaveCount(0)
})
