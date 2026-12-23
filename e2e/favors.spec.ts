import { expect, test } from '@playwright/test'
import { closeSheet, onboard, seedDb } from './helpers'

const at = '2026-12-01T10:00:00.000Z'
const met = (refId: string) => ({ id: `met-${refId}`, kind: 'visitor', refId, at, seenAt: at })

test('小动物心愿：送出收获、图鉴得爱心、刷新还在；换一个没有损失；3D 里也能打开', async ({ page }) => {
  await onboard(page)
  await seedDb(page, {
    // 徽章也先记成看过，免得弹“有好消息”
    unlocks: [met('rabbit'), met('ladybug'), { ...met('first-visitor'), kind: 'badge' }],
    inventory: [{ id: 'carrots', catalogId: 'harvest-carrot', count: 3 }],
  })
  const rabbit = page.getByRole('button', { name: /^小兔的心愿/ })
  const ladybug = page.getByRole('button', { name: /^瓢虫的心愿/ })
  const card = page.getByRole('dialog')

  await rabbit.tap()
  await expect(card).toContainText('2 / 2')
  await card.getByRole('button', { name: '送给它' }).tap()
  await expect(card).toContainText('小兔的心愿实现啦')
  await card.getByRole('button', { name: '太好啦' }).tap()
  await expect(rabbit).toHaveCount(0)

  await ladybug.tap()
  await expect(card).toContainText('送 1 个番茄')
  await card.getByRole('button', { name: '换一个' }).tap()
  await expect(card).toHaveCount(0)

  await page.reload()
  await expect(page.locator('.favor-chip')).toHaveCount(1)
  await page.getByRole('button', { name: '背包' }).tap()
  await expect(page.locator('.bag-card', { hasText: '胡萝卜' })).toContainText('×1')
  await closeSheet(page)
  await page.getByRole('button', { name: '图鉴' }).tap()
  await page.getByRole('button', { name: '💗 心愿' }).tap()
  await expect(page.getByLabel('友情爱心 1 颗，一共 3 颗')).toHaveCount(1)
  await closeSheet(page)

  await page.getByRole('button', { name: '木作 3D' }).tap()
  await page.locator('.favor-chip').tap()
  await expect(card.getByRole('button', { name: '知道啦' })).toBeVisible()
})
