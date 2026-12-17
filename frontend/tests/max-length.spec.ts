import { expect, test } from '@playwright/test'

const API = '/api/questions'

test('speichert eine Frage mit 255 Zeichen', async ({ request }) => {
  const frage = `Welche Allergien sind bekannt? ${Date.now()} `.padEnd(255, 'x')
  const response = await request.post(API, {
    data: { question: frage, answers: ['Penicillin'] },
  })
  expect(response.status()).toBe(201)
})

test('lehnt eine Frage mit 256 Zeichen ab', async ({ request }) => {
  const frage = `Welche Allergien sind bekannt? ${Date.now()} `.padEnd(256, 'x')
  const response = await request.post(API, {
    data: { question: frage, answers: ['Penicillin'] },
  })
  expect(response.status()).toBe(400)
})

test('speichert eine Antwort mit 255 Zeichen', async ({ request }) => {
  const response = await request.post(API, {
    data: {
      question: `Welche Medikamente werden eingenommen? ${Date.now()}`,
      answers: ['x'.repeat(255)],
    },
  })
  expect(response.status()).toBe(201)
})

test('lehnt ab, wenn eine von mehreren Antworten 256 Zeichen hat', async ({ request }) => {
  const response = await request.post(API, {
    data: {
      question: `Welche Vorerkrankungen gibt es? ${Date.now()}`,
      answers: ['Asthma', 'x'.repeat(256)],
    },
  })
  expect(response.status()).toBe(400)
})