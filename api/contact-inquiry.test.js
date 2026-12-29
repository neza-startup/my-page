import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { handleContactInquiry } from './contact-inquiry.js'
import { validateContactInquiry } from '../src/mypage/contactInquiry.js'

const VALID = {
  businessType: 'Barbería',
  name: 'Carlos Méndez',
  whatsapp: '55 1234 5678',
  email: 'carlos@negocio.com',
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
      email: 'Carlos@Negocio.com',
    })
    assert.equal(result.ok, true)
    assert.equal(result.values.name, 'Carlos Méndez')
    assert.equal(result.values.whatsapp, '+52 5512345678')
    assert.equal(result.values.whatsappDigits, '5512345678')
    assert.equal(result.values.email, 'carlos@negocio.com')
    assert.equal(result.values.message, '')
  })

  it('accepts an optional message and keeps line breaks', () => {
    const result = validateContactInquiry({
      ...VALID,
      message: '  Quiero catálogo.\nY agenda.  ',
    })
    assert.equal(result.ok, true)
    assert.equal(result.values.message, 'Quiero catálogo.\nY agenda.')
  })

  it('rejects a message longer than 2000 characters', () => {
    const result = validateContactInquiry({
      ...VALID,
      message: 'x'.repeat(2001),
    })
    assert.equal(result.ok, false)
    assert.equal(result.fields.message, 'El mensaje es demasiado largo.')
  })

  it('accepts a WhatsApp number that already includes 52', () => {
    const result = validateContactInquiry({
      ...VALID,
      whatsapp: '+52 55 1234 5678',
    })
    assert.equal(result.ok, true)
    assert.equal(result.values.whatsappDigits, '5512345678')
  })

  it('requires business type, name, WhatsApp, and email', () => {
    const result = validateContactInquiry({})
    assert.equal(result.ok, false)
    assert.equal(result.fields.businessType, 'Elige el tipo de negocio.')
    assert.equal(result.fields.name, 'Escribe tu nombre o el de tu negocio.')
    assert.equal(result.fields.whatsapp, 'Escribe un teléfono de 10 dígitos.')
    assert.equal(result.fields.email, 'Escribe tu correo electrónico.')
  })

  it('rejects a short WhatsApp number, an unknown business type, and a bad email', () => {
    const result = validateContactInquiry({
      ...VALID,
      businessType: 'Farmacia',
      whatsapp: '123',
      email: 'no-es-correo',
    })
    assert.equal(result.ok, false)
    assert.equal(result.fields.businessType, 'Elige un tipo de negocio de la lista.')
    assert.equal(result.fields.whatsapp, 'Escribe un teléfono de 10 dígitos.')
    assert.equal(result.fields.email, 'Escribe un correo electrónico válido.')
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
      body: { ...VALID, whatsapp: '123', email: 'malo' },
      env: SMTP_ENV,
      sendMail: async () => {},
    })
    assert.equal(result.status, 400)
    assert.equal(result.body.fields.whatsapp, 'Escribe un teléfono de 10 dígitos.')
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

  it('sends a Spanish email with a wa.me link, escaped HTML, and Reply-To', async () => {
    const sent = []
    const result = await handleContactInquiry({
      method: 'POST',
      body: {
        ...VALID,
        name: 'Café <Central>',
        email: 'hola@negocio.com',
        message: 'Hola <script>alert(1)</script>\nSegunda línea',
      },
      env: SMTP_ENV,
      sendMail: async (mail) => {
        sent.push(mail)
      },
    })

    assert.equal(result.status, 200)
    assert.equal(sent.length, 1)
    assert.equal(sent[0].to, 'contact@nezastartup.com')
    assert.equal(sent[0].replyTo, 'hola@negocio.com')
    assert.equal(sent[0].subject, 'Nueva solicitud myPage: Café <Central>')
    assert.match(sent[0].text, /Tipo de negocio: Barbería/)
    assert.match(sent[0].text, /Nombre: Café <Central>/)
    assert.match(sent[0].text, /Teléfono: \+52 5512345678/)
    assert.match(sent[0].text, /Correo electrónico: hola@negocio.com/)
    assert.match(sent[0].text, /Mensaje: Hola <script>alert\(1\)<\/script>\nSegunda línea/)
    assert.match(sent[0].html, /Café &lt;Central&gt;/)
    assert.match(sent[0].html, /Teléfono: <a href="https:\/\/wa\.me\/525512345678">\+52 5512345678<\/a>/)
    assert.match(sent[0].html, /Correo electrónico: <b>hola@negocio.com<\/b>/)
    assert.match(sent[0].html, /Hola &lt;script&gt;alert\(1\)&lt;\/script&gt;<br\/>Segunda línea/)
    assert.doesNotMatch(sent[0].html, /<script>/)
  })

  it('shows an em dash when the optional message is empty', async () => {
    const sent = []
    const result = await handleContactInquiry({
      method: 'POST',
      body: VALID,
      env: SMTP_ENV,
      sendMail: async (mail) => {
        sent.push(mail)
      },
    })

    assert.equal(result.status, 200)
    assert.match(sent[0].text, /Mensaje: —/)
    assert.match(sent[0].html, /<p>—<\/p>/)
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
