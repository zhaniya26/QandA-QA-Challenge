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

test('findet eine Frage nicht über einen Teil des Textes oder mit Leerzeichen am Ende', async ({ request }) => {
  const frage = `Wann ist die Ordination geschlossen? ${Date.now()}`
  const gespeichert = await request.post('/api/questions', {
    data: { question: frage, answers: ['Am Wochenende'] },
  })
  expect(gespeichert.status()).toBe(201)

  for (const abweichung of [frage.slice(0, -1), `${frage} `]) {
    const response = await request.get('/api/questions', { params: { question: abweichung } })
    expect(await response.json()).toEqual({ answers: [STANDARDANTWORT] })
  }
})