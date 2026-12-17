import { expect, test } from '@playwright/test'

test('zeigt nach einem Doppelklick auf „Frage speichern“ keine Fehlermeldung', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Frage', { exact: true }).fill(`Wann ist die Blutabnahme? ${Date.now()}`)
  await page.getByLabel('Antworten (eine pro Zeile)').fill('Täglich ab 7 Uhr')
  await page.getByRole('button', { name: 'Frage speichern' }).dblclick()

  await expect(page.getByRole('status')).toHaveText('Frage gespeichert.')
  await page.waitForTimeout(500) 
  await expect(page.getByRole('alert')).toHaveCount(0)
})
