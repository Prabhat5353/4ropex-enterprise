export const CONTACT_EMAIL = '4ropexenterprise@gmail.com';
export const WHATSAPP_DISPLAY = '+91 6262515277';
export const WHATSAPP_NUMBER = '916262515277';

export function getWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function getMailtoUrl(subject: string, body: string): string {
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function formatInr(amount: number): string {
  if (amount <= 0) return 'Custom Quote';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
