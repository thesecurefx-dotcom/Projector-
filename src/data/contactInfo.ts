export const BUSINESS_CONTACT = {
  brandName: 'ADM Communication',
  whatsappDisplay: '09127991499',
  whatsappIntl: '2349127991499',
  callNumbers: [
    { display: '09123789491', tel: '+2349123789491' },
    { display: '09133238798', tel: '+2349133238798' },
  ],
  address: 'Akara junction ooo Oto block industry Ozobuko off Abuloma Road, Ph',
  email: 'support@admcommunication.com',
  hours: 'Online Support: 24/7 · Showroom: Mon–Sat 8:30 AM – 7:00 PM',
} as const;

export function buildWhatsAppUrl(
  message = 'Hello ADM Communication, I would like to inquire about a phone or accessory.'
): string {
  const encoded = encodeURIComponent(message.trim());
  return `https://wa.me/${BUSINESS_CONTACT.whatsappIntl}?text=${encoded}`;
}
