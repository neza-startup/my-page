import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { handleContactInquiry } from './contact-inquiry.js'
import { validateContactInquiry } from '../src/mypage/contactInquiry.js'

const VALID = {
  businessType: 'Barbería',
  name: 'Carlos Méndez',
  whatsapp: '55 1234 5678',
}

const SMTP_ENV = {
  SMTP_USER: 'user@example.com',
  SMTP_PASS: 'secret',
  SMTP_FROM: 'Neza <noreply@example.com>',
}

describe('validateContactInquiry', () => {
  it('accepts a complete inquiry and normalizes WhatsApp with +52', () => {
    const result = validateContactInquiry({
      ...VALID,
      name: '  Carlos Méndez  ',
      whatsapp: '55 1234 5678',
    })
    assert.equal(result.ok, true)
    assert.equal(result.values.name, 'Carlos Méndez')
    assert.equal(result.values.whatsapp, '+52 5512345678')
    assert.equal(result.values.whatsappDigits, '5512345678')
  })

  it('accepts a WhatsApp number that already includes 52', () => {
    const result = validateContactInquiry({
      ...VALID,
      whatsapp: '+52 55 1234 5678',
    })
    assert.equal(result.ok, true)
    assert.equal(result.values.whatsappDigits, '5512345678')
  })

  it('requires business type, name, and WhatsApp', () => {
    const result = validateContactInquiry({})
    assert.equal(result.ok, false)
    assert.equal(result.fields.businessType, 'Elige el tipo de negocio.')
    assert.equal(result.fields.name, 'Escribe tu nombre o el de tu negocio.')
    assert.equal(result.fields.whatsapp, 'Escribe un WhatsApp de 10 dígitos.')
  })

  it('rejects a short WhatsApp number and an unknown business type', () => {
    const result = validateContactInquiry({
      ...VALID,
      businessType: 'Farmacia',
      whatsapp: '123',
    })
    assert.equal(result.ok, false)
    assert.equal(result.fields.businessType, 'Elige un tipo de negocio de la lista.')
    assert.equal(result.fields.whatsapp, 'Escribe un WhatsApp de 10 dígitos.')
  })
})

describe('handleContactInquiry', () => {
  it('rejects non-POST methods', async () => {
    const result = await handleContactInquiry({ method: 'GET', body: VALID, env: SMTP_ENV })
    assert.equal(result.status, 405)
  })

  it('returns 400 when the payload is invalid', async () => {
    const result = await handleContactInquiry({
      method: 'POST',
      body: { ...VALID, whatsapp: '123' },
      env: SMTP_ENV,
      sendMail: async () => {},
    })
    assert.equal(result.status, 400)
    assert.equal(result.body.fields.whatsapp, 'Escribe un WhatsApp de 10 dígitos.')
  })

  it('returns 503 when SMTP credentials are missing', async () => {
    const result = await handleContactInquiry({
      method: 'POST',
      body: VALID,
      env: {},
      sendMail: async () => {},
    })
    assert.equal(result.status, 503)
  })

  it('sends a Spanish email with a wa.me link, escaped HTML, and no Reply-To', async () => {
    const sent = []
    const result = await handleContactInquiry({
      method: 'POST',
      body: {
        ...VALID,
        name: 'Café <Central>',
      },
      env: SMTP_ENV,
      sendMail: async (mail) => {
        sent.push(mail)
      },
    })

    assert.equal(result.status, 200)
    assert.equal(sent.length, 1)
    assert.equal(sent[0].to, 'contact@nezastartup.com')
    assert.equal(sent[0].replyTo, undefined)
    assert.equal(sent[0].subject, 'Nueva solicitud myPage: Café <Central>')
    assert.match(sent[0].text, /Tipo de negocio: Barbería/)
    assert.match(sent[0].text, /Nombre: Café <Central>/)
    assert.match(sent[0].text, /WhatsApp: \+52 5512345678/)
    assert.match(sent[0].html, /Café &lt;Central&gt;/)
    assert.match(sent[0].html, /href="https:\/\/wa\.me\/525512345678"/)
    assert.doesNotMatch(sent[0].html, /<script>/)
  })

  it('returns 502 when sendMail fails', async () => {
    const result = await handleContactInquiry({
      method: 'POST',
      body: VALID,
      env: SMTP_ENV,
      sendMail: async () => {
        throw new Error('smtp down')
      },
    })
    assert.equal(result.status, 502)
  })
})
