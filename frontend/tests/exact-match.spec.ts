import { expect, test } from '@playwright/test'

const STANDARDANTWORT =
  'Die Antwort auf die Frage nach dem Leben, dem Universum und dem ganzen Rest ist 42.'

test('behandelt eine Frage mit anderer Groß-/Kleinschreibung als unbekannt', async ({ page }) => {
  const id = Date.now()
  const gespeicherteFrage = `Wann ist die Ordination geöffnet? ${id}`
  const gesuchteFrage = `wann ist die ordination geöffnet? ${id}`

  await page.goto('/')
  await page.getByLabel('Frage', { exact: true }).fill(gespeicherteFrage)
  await page.getByLabel('Antworten (eine pro Zeile)').fill('Montag bis Freitag')
  await page.getByRole('button', { name: 'Frage speichern' }).click()
  await expect(page.getByRole('status')).toHaveText('Frage gespeichert.')

  await page.getByLabel('Gesuchte Frage').fill(gesuchteFrage)
  await page.getByRole('button', { name: 'Antworten anzeigen' }).click()

  await expect(page.getByRole('listitem')).toHaveText([STANDARDANTWORT])
})