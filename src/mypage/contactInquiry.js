export const BUSINESS_TYPES = [
  'Barbería',
  'Relojería',
  'Café / Restaurante',
  'Tienda / Boutique',
  'Consultorio',
  'Otro',
]

export const EMPTY_INQUIRY = {
  businessType: 'Barbería',
  name: '',
  whatsapp: '',
  email: '',
  message: '',
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function asText(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim()
}

export function mxWhatsappDigits(value) {
  let digits = String(value ?? '').replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('52')) digits = digits.slice(2)
  if (digits.length === 13 && digits.startsWith('521')) digits = digits.slice(3)
  return digits
}

export function formatMxWhatsapp(digits) {
  return `+52 ${digits}`
}

export function whatsappWaMeUrl(digits) {
  return `https://wa.me/52${digits}`
}

export function validateContactInquiry(input) {
  const values = {
    businessType: asText(input?.businessType),
    name: asText(input?.name),
    whatsapp: asText(input?.whatsapp),
    email: asText(input?.email).toLowerCase(),
    message: String(input?.message ?? '').trim(),
  }
  const fields = {}
  const digits = mxWhatsappDigits(values.whatsapp)

  if (!values.businessType) fields.businessType = 'Elige el tipo de negocio.'
  else if (!BUSINESS_TYPES.includes(values.businessType)) {
    fields.businessType = 'Elige un tipo de negocio de la lista.'
  }
  if (!values.name) fields.name = 'Escribe tu nombre o el de tu negocio.'
  if (!values.whatsapp) fields.whatsapp = 'Escribe un WhatsApp de 10 dígitos.'
  else if (digits.length !== 10) fields.whatsapp = 'Escribe un WhatsApp de 10 dígitos.'
  if (!values.email) fields.email = 'Escribe tu correo electrónico.'
  else if (values.email.length > 120 || !EMAIL.test(values.email)) {
    fields.email = 'Escribe un correo electrónico válido.'
  }
  if (values.message.length > 2000) fields.message = 'El mensaje es demasiado largo.'

  if (Object.keys(fields).length > 0) return { ok: false, fields, values }
  return {
    ok: true,
    values: {
      ...values,
      whatsappDigits: digits,
      whatsapp: formatMxWhatsapp(digits),
    },
  }
}

export async function submitContactInquiry(values) {
  const response = await fetch('/api/contact-inquiry', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(values),
  })

  const data = await response.json().catch(() => null)

  if (!response.ok || !data?.ok) {
    return { ok: false, fields: data?.fields }
  }
  return { ok: true }
}
