import { expect, test } from '@playwright/test'

const API = '/api/questions'
const STANDARDANTWORT =
  'Die Antwort auf die Frage nach dem Leben, dem Universum und dem ganzen Rest ist 42.'

test('zeigt bei einer unbekannten Frage die Standardantwort', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Gesuchte Frage').fill(`Welche Impfungen sind fällig? ${Date.now()}`)
  await page.getByRole('button', { name: 'Antworten anzeigen' }).click()
  await expect(page.getByRole('listitem')).toHaveText([STANDARDANTWORT])
})

test('lehnt eine Frage ohne Antwort ab', async ({ request }) => {
  const response = await request.post(API, {
    data: { question: `Wer hat heute Dienst? ${Date.now()}`, answers: [] },
  })
  expect(response.status()).toBe(400)
})

test('zeigt eine Fehlermeldung, wenn die Frage schon gespeichert ist', async ({ page, request }) => {
  const frage = `Brauche ich einen Termin? ${Date.now()}`

  const response = await request.post(API, { data: { question: frage, answers: ['Ja'] } })
  expect(response.status()).toBe(201)

  await page.goto('/')
  await page.getByLabel('Frage', { exact: true }).fill(frage)
  await page.getByLabel('Antworten (eine pro Zeile)').fill('Nein')
  await page.getByRole('button', { name: 'Frage speichern' }).click()

  await expect(page.getByRole('alert')).toHaveText('Diese Frage ist bereits gespeichert.')
})

test('zeigt 100 Antworten vollständig an', async ({ page, request }) => {
  const frage = `Welche Leistungen werden angeboten? ${Date.now()}`
  const antworten = Array.from({ length: 100 }, (_, i) => `Leistung ${String(i + 1).padStart(3, '0')}`)
  const response = await request.post(API, { data: { question: frage, answers: antworten } })
  expect(response.status()).toBe(201)

  await page.goto('/')
  await page.getByLabel('Gesuchte Frage').fill(frage)
  await page.getByRole('button', { name: 'Antworten anzeigen' }).click()
  await expect(page.getByRole('listitem')).toHaveText(antworten)
})