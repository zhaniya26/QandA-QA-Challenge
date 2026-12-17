import { expect, test } from '@playwright/test'

test('zeigt eine verständliche Meldung, wenn das Backend nicht erreichbar ist', async ({ page }) => {
  await page.route('**/api/questions?*', (route) => route.fulfill({ status: 502, body: '' }))

  await page.goto('/')
  await page.getByLabel('Gesuchte Frage').fill('Wann ist die Ordination geöffnet?')
  await page.getByRole('button', { name: 'Antworten anzeigen' }).click()

  await expect(page.getByRole('alert')).toHaveText(
    /Anfrage fehlgeschlagen|konnten nicht abgerufen werden/,
  )
})