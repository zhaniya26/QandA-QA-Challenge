import { expect, test } from '@playwright/test'

test('zeigt die Schritte eines Arztbesuchs in der eingegebenen Reihenfolge', async ({ page }) => {
  const frage = `Wie läuft ein Arztbesuch ab? ${Date.now()}`
  const antworten = ['Anmeldung', 'Untersuchung', 'Befundbesprechung']

  await page.goto('/')
  await page.getByLabel('Frage', { exact: true }).fill(frage)
  await page.getByLabel('Antworten (eine pro Zeile)').fill(antworten.join('\n'))
  await page.getByRole('button', { name: 'Frage speichern' }).click()
  await expect(page.getByRole('status')).toHaveText('Frage gespeichert.')

  await page.getByLabel('Gesuchte Frage').fill(frage)
  await page.getByRole('button', { name: 'Antworten anzeigen' }).click()

  await expect(page.getByRole('listitem')).toHaveText(antworten)
})