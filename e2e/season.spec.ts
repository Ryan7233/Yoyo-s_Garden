import { expect, test } from '@playwright/test'
import { closeSheet, onboard, seedDb } from './helpers'

const coins = { ledger: [{ id: 'gift', at: '2026-12-01T10:00:00.000Z', date: '2026-12-01', currency: 'coin', amount: 200, reason: 'gift' }] }

test('圣诞节：商店多一个分类，买到的进背包；过了季分类收起来，买过的还在', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-24T18:00:00+08:00'))
  await onboard(page)
  await seedDb(page, coins)
  await page.getByRole('button', { name: '商店' }).tap()
  await page.getByRole('button', { name: '圣诞节' }).tap()
  await expect(page.locator('.shop-card')).toHaveCount(5)
  await page.locator('.shop-card', { hasText: '圣诞树' }).getByRole('button', { name: '买' }).tap()
  await page.getByRole('button', { name: '买！' }).tap()
  await closeSheet(page)

  await page.clock.setFixedTime(new Date('2027-03-01T18:00:00+08:00'))
  await page.reload()
  await page.getByRole('button', { name: '商店' }).tap()
  await expect(page.locator('.shop-tab').first()).toContainText('种子')
  await expect(page.getByRole('button', { name: '圣诞节' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: '冬天' })).toHaveCount(0)
  await closeSheet(page)
  await page.getByRole('button', { name: '背包' }).tap()
  await expect(page.locator('.bag-card', { hasText: '圣诞树' })).toContainText('×1')
})

test('冬天有雪景，春天就化了；春节那两周多一个分类', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-23T10:00:00+08:00'))
  await onboard(page)
  await expect(page.locator('.garden.winter .snowfall')).toHaveCount(1)
  await page.getByRole('button', { name: '商店' }).tap()
  await expect(page.locator('.shop-tab').first()).toContainText('春节')
  await page.getByRole('button', { name: '春节' }).tap()
  await expect(page.locator('.shop-card')).toHaveCount(5)
  await page.getByRole('button', { name: '冬天' }).tap()
  await expect(page.locator('.shop-card')).toHaveCount(5)

  await page.clock.setFixedTime(new Date('2027-03-01T10:00:00+08:00'))
  await page.reload()
  await expect(page.locator('.garden')).toBeVisible()
  await expect(page.locator('.garden.winter')).toHaveCount(0)
})
