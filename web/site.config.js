// ─────────────────────────────────────────────────────────────────────────────
//  Site-wide settings used for SEO, social sharing and structured data.
//  If the domain changes, update siteUrl (no trailing slash) and rebuild.
//  Phone/email/address shown on the site are edited in the dashboard (/admin);
//  the values here are only used in search-engine data baked in at build time.
// ─────────────────────────────────────────────────────────────────────────────
export default {
  siteUrl: 'https://strichlandlp.com',
  name: 'Strichland Law Practice',
  shortName: 'Strichland',
  tagline: 'Law. Strategy. Results.',
  description:
    'Strichland Law Practice is a full-service Lagos law firm advising businesses and individuals on corporate, real estate, energy, employment, criminal, insolvency and election law.',
  locale: 'en_NG',
  phone: '+234 901 729 1907',
  phoneE164: '+2349017291907',
  email: 'hello@strichlandlp.com',
  address: {
    streetAddress: 'House 1, Fresh Gardens Estate, 7 Ladoke Akintola Street, Ikeja GRA',
    addressLocality: 'Ikeja',
    addressRegion: 'Lagos',
    addressCountry: 'NG',
  },
  // Office pin for Google (structured data). Confirm on Google Maps before launch.
  geo: null,
  services: ['Corporate commercial law', 'Real estate law', 'Energy, oil and gas law', 'Start-up and non-profit advisory', 'Election petitions', 'Employment law', 'Criminal defence', 'Insolvency', 'Healthcare law', 'Litigation and dispute resolution'],
  themeColor: '#06110e',
  ogImage: '/og-image.jpg',
  ogImageAlt: 'Strichland Law Practice — Law. Strategy. Results.',
  sameAs: ['https://www.linkedin.com/company/strichlandlp/', 'https://www.instagram.com/strichlandlaw', 'https://x.com/strichlandlp'],
}
