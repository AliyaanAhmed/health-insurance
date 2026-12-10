import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

async function signInToBroker(page: Page) {
  const portal = page.getByRole('region', { name: 'InsureAI Broker Portal' })
  await portal.getByLabel(/Email/).fill('broker@example.test')
  await portal.getByLabel(/Password/).fill('Demo@1234')
  await portal.getByRole('button', { name: 'Sign in', exact: true }).click()
  for (let digit = 1; digit <= 6; digit++) {
    await portal.getByLabel(`Digit ${digit}`).fill(String(digit))
  }
  await portal.getByRole('button', { name: 'Verify and continue' }).click()
  return portal
}

test('landing navigation opens the broker demo and returns to the Health flow', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Dashboard' }).click()
  await expect(page).toHaveURL(/#\/dashboard$/)

  const portal = await signInToBroker(page)
  await expect(portal.getByRole('link', { name: 'Quotes', exact: true })).toBeVisible()
  await portal.getByRole('link', { name: 'Quotes', exact: true }).click()
  await expect(portal.getByRole('heading', { name: 'Quotes', exact: true })).toBeVisible()
  const skip = portal.getByRole('link', { name: 'Skip to content' })
  await skip.focus()
  await skip.press('Enter')
  await expect(portal.locator('#broker-content')).toBeFocused()
  await expect(page).toHaveURL(/#\/dashboard$/)

  const download = page.waitForEvent('download')
  await portal.getByRole('button', { name: 'Export CSV' }).click()
  expect((await download).suggestedFilename()).toBe('quotes.csv')

  await portal.locator('#broker-content').getByRole('button', { name: 'Create quote' }).click()
  await portal.getByRole('button', { name: /Enter company manually/ }).click()
  await expect(portal.getByRole('heading', { name: 'Company info' })).toBeVisible()
  await portal.getByLabel(/Company name/).fill('Demo Company')

  await page.locator('.site-header').getByRole('link', { name: 'InsureAI Health' }).click()
  await page.getByRole('link', { name: /Just me/ }).click()
  await expect(page).toHaveURL(/#\/inquiry\/start\/0\?for=self$/)
  await page.getByRole('button', { name: /Enter details manually/ }).click()
  await expect(page).toHaveURL(/#\/inquiry\/cover\/0\?for=self$/)
})

test('resending a member form updates its quote and member status', async ({ page }) => {
  await page.goto('/#/dashboard')
  const portal = await signInToBroker(page)
  await portal.getByRole('link', { name: 'Quotes', exact: true }).click()
  await portal.getByRole('searchbox', { name: 'Search quotes' }).fill('Crescent Medical')
  await portal.getByRole('row', { name: /Crescent Medical Centre/ }).click()
  await portal.getByRole('tab', { name: /^MAF/ }).click()

  const failed = portal
    .getByRole('row')
    .filter({
      has: page.getByRole('cell', { name: 'Failed', exact: true }),
    })
    .first()
  const actions = await failed
    .getByRole('button', { name: /^Actions for/ })
    .getAttribute('aria-label')
  expect(actions).toBeTruthy()
  await failed.getByRole('button', { name: /^Actions for/ }).click()
  await portal.getByRole('menuitem', { name: 'Resend' }).click()

  const member = portal.getByRole('row').filter({
    has: page.getByRole('button', { name: actions!, exact: true }),
  })
  await expect(member.getByRole('cell', { name: 'Sent', exact: true })).toBeVisible()
})

test('dashboard filters quotes and opens the drawer workflows', async ({ page }) => {
  await page.goto('/#/dashboard')
  const portal = await signInToBroker(page)
  const metrics = portal.getByRole('region', { name: 'Quote summary metrics' })
  await expect(metrics.getByRole('button')).toHaveCount(8)
  const recent = portal.getByRole('region', { name: 'Recent quotes' })

  await metrics.getByRole('button', { name: /^Drafts/ }).click()
  await expect(recent.getByRole('row', { name: /Al Noor Trading/ })).toBeVisible()
  await expect(recent.getByRole('row', { name: /Al Reem Hospitality/ })).toHaveCount(0)
  await recent.getByRole('searchbox').fill('nonexistent')
  await expect(recent.getByText('No matching quotes')).toBeVisible()
  await portal.getByRole('button', { name: 'Clear active filter' }).click()

  await recent.getByRole('row', { name: /Al Noor Trading/ }).click()
  await expect(portal.getByRole('dialog', { name: 'Al Noor Trading LLC' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(portal.getByRole('dialog')).toHaveCount(0)

  await portal.getByRole('button', { name: 'Fix census' }).click()
  await expect(portal.getByRole('dialog', { name: /Fix census.*Al Noor/ })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(portal.getByRole('dialog')).toHaveCount(0)

  await portal.getByRole('button', { name: 'Create quote' }).click()
  const create = portal.getByRole('dialog', { name: 'Create SME health quote' })
  await create.getByLabel('Company name').fill('Demo Logistics LLC')
  await create.getByRole('button', { name: 'Abu Dhabi' }).click()
  await create.getByRole('button', { name: 'Continue to census' }).click()
  await expect(portal.getByRole('heading', { name: 'Company info' })).toBeVisible()
  await expect(portal.getByLabel('Company name')).toHaveValue('Demo Logistics LLC')
  await expect(portal.getByLabel('Emirate of registration')).toHaveValue('Abu Dhabi')
})

test('dashboard remains reachable in the narrow mobile header', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await page.goto('/')
  const dashboard = page.getByRole('link', { name: 'Dashboard' })
  await expect(dashboard).toBeVisible()
  await page.evaluate(() => document.fonts.ready)

  const brand = await page.getByRole('link', { name: 'InsureAI Health' }).boundingBox()
  const link = await dashboard.boundingBox()
  expect(link!.y).toBeGreaterThanOrEqual(brand!.y + brand!.height)
  expect(link!.x + link!.width).toBeLessThanOrEqual(320)

  await dashboard.click()
  await expect(
    page
      .getByRole('region', { name: 'InsureAI Broker Portal' })
      .getByRole('heading', { name: 'Sign in', exact: true }),
  ).toBeVisible()
  const portal = await signInToBroker(page)
  const toggle = portal.getByRole('button', { name: 'Open navigation menu' })
  await expect(toggle).toBeVisible()
  const navPill = await portal.locator('.bd-nav-pill').boundingBox()
  const mobileToggle = await toggle.boundingBox()
  expect(mobileToggle!.x + mobileToggle!.width).toBeLessThanOrEqual(navPill!.x + navPill!.width)
  await toggle.click()
  await expect(
    portal
      .getByRole('navigation', { name: 'Mobile navigation' })
      .getByRole('link', { name: 'Quotes' }),
  ).toBeVisible()
})
