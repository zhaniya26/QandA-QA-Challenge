import { expect, test } from '@playwright/test'

const API = '/api/questions'

test('zeigt HTML in Antworten als Text an und führt es nicht aus', async ({ page, request }) => {
  const frage = `Ist die Eingabe sicher? ${Date.now()}`
  const antwort = '<img src=x onerror="document.title=\'gehackt\'">'
  await request.post(API, { data: { question: frage, answers: [antwort] } })

  await page.goto('/')
  await page.getByLabel('Gesuchte Frage').fill(frage)
  await page.getByRole('button', { name: 'Antworten anzeigen' }).click()

  await expect(page.getByRole('listitem')).toHaveText([antwort])
  await expect(page.getByRole('listitem').locator('img')).toHaveCount(0)
  await expect(page).toHaveTitle('Fragen und Antworten')
})