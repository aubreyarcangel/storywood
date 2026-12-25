import type { Page } from '@playwright/test'

/** Starts a new child who reads short words, from the first screen, or from "Who is reading?", and skips the starting check. Ends in the wood. */
export async function addChild(page: Page, name: string): Promise<void> {
  await page.goto('/#/children')
  const add = page.getByRole('button', { name: 'Add a child' })
  const field = page.getByLabel('Name')
  await add.or(field).waitFor()
  if (await add.isVisible()) await add.click()
  await field.fill(name)
  await page.getByRole('button', { name: 'Yes' }).click()
  await page.getByRole('button', { name: 'Back to the wood' }).click()
}
