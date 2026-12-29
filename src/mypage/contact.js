const WHATSAPP_NUMBER = '527774447232'

export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`
export const MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=Cuernavaca%20y%20CDMX'
export const PHONE_TEL = 'tel:+527774447232'
export const PHONE_LABEL = '+52 777 444 7232'
export const EMAIL_MAILTO = 'mailto:contact@nezastartup.com'
export const EMAIL_LABEL = 'contact@nezastartup.com'
export const NEZA_URL = 'https://nezastartup.com'
export const NEZA_HOST = 'nezastartup.com'
export const INSTAGRAM_URL = 'https://www.instagram.com/neza.startup'
export const FACEBOOK_URL = 'https://www.facebook.com/neza.startup'
export const LINK_IN_BIO_URL = 'https://www.nezastartup.com/link-in-bio'
export const CONTACT_MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=Cuernavaca%20y%20CDMX%2C%20M%C3%A9xico'

export function whatsappUrl(message) {
  return `${WHATSAPP_URL}?text=${encodeURIComponent(message)}`
}

export function planWhatsappUrl(plan) {
  return whatsappUrl(`Hola, me interesa el plan ${plan} de myPage.`)
}

export const PLAN_URLS = {
  'Básico': planWhatsappUrl('Básico'),
  Negocio: planWhatsappUrl('Negocio'),
  Pro: planWhatsappUrl('Pro'),
}
