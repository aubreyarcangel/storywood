import type { Page } from '@playwright/test'
import { giveVoice } from './fakeVoice'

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

/**
 * Opens the app again at an address, with what is saved now, in a page of its own. Loading over a page that has only just opened now and
 * then crashes the part of Safari's engine that loads files.
 */
export async function reopen(page: Page, address: string) {
  const context = page.context()
  await page.close()
  const next = await context.newPage()
  const voice = await giveVoice(next)
  await next.goto(address)
  return { page: next, voice }
}
