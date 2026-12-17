import { expect, test } from '@playwright/test'

const API = '/api/questions'

test('zeigt die Antwort der zuletzt gestellten Frage, auch wenn eine ältere später eintrifft', async ({ page, request }) => {
  const id = Date.now()
  const ersteFrage = `Welche Allergie hat Testperson A? ${id}`
  const zweiteFrage = `Welche Allergie hat Testperson B? ${id}`
  await request.post(API, { data: { question: ersteFrage, answers: ['Penicillin'] } })
  await request.post(API, { data: { question: zweiteFrage, answers: ['Keine'] } })

  let freigeben = () => {}
  const warten = new Promise<void>((resolve) => { freigeben = resolve })
  await page.route(
    (url) => url.searchParams.get('question') === ersteFrage,
    async (route) => {
      await warten
      await route.continue()
    },
  )

  await page.goto('/')
  const suchfeld = page.getByLabel('Gesuchte Frage')
  const knopf = page.getByRole('button', { name: 'Antworten anzeigen' })

  await suchfeld.fill(ersteFrage)
  await knopf.click()
  await suchfeld.fill(zweiteFrage)
  await knopf.click()
  await expect(page.getByRole('listitem')).toHaveText(['Keine'])

  const alteAntwort = page.waitForResponse(
    (response) => new URL(response.url()).searchParams.get('question') === ersteFrage,
  )
  freigeben()
  await (await alteAntwort).finished()
  await page.waitForTimeout(300) 

  await expect(page.getByRole('listitem')).toHaveText(['Keine'])
})