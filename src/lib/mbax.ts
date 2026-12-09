/* Coordonnées de l'agence qui a conçu cette boutique de démonstration. */
export const MBAX = {
  name: 'Mbax Digital',
  site: 'https://mbaxdigital.com',
  siteLabel: 'mbaxdigital.com',
  portfolio: 'https://mbaxdigital.com/realisations',
  whatsapp: '221785787979',
  whatsappDisplay: '+221 78 578 79 79',
  secondary: '221766156198',
  secondaryDisplay: '+221 76 615 61 98',
  email: 'support@mbaxdigital.com',
  telegram: 'https://t.me/mbaxdigital',
  services: ['Sites web & e-commerce', 'Applications mobiles', 'Chatbots WhatsApp & IA', 'Vidéos et publicités IA'],
};

export const waLink = (message: string, phone: string = MBAX.whatsapp) =>
  `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

export const AGENCY_MESSAGE =
  "Bonjour Mbax Digital, j'ai vu la boutique de démonstration YOON Running et je voudrais un site comme celui-ci pour mon entreprise.";
