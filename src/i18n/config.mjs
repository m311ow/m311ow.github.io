export const defaultLocale = 'en';

export const locales = ['en', 'sk', 'cs', 'ro', 'es', 'sv'];

export const localeLabels = {
	en: 'English',
	sk: 'Sloven\u010dina',
	cs: '\u010ce\u0161tina',
	ro: 'Rom\u00e2n\u0103',
	es: 'Espa\u00f1ol',
	sv: 'Svenska',
};

export const localeHtmlLang = {
	en: 'en',
	sk: 'sk',
	cs: 'cs',
	ro: 'ro',
	es: 'es',
	sv: 'sv',
};

export const routeTranslations = {
	sk: {
		'/contact': '/kontakt',
		'/contact-fail': '/kontakt/chyba',
		'/contact-success': '/kontakt/dakujeme',
		'/insights': '/clanky',
		'/privacy-policy': '/ochrana-osobnych-udajov',
		'/references': '/referencie',
		'/services/epd': '/sluzby/epd',
		'/services/epd-verification': '/sluzby/overenie-epd',
		'/terms-of-service': '/podmienky-pouzivania',
	},
	cs: {
		'/contact': '/kontakt',
		'/contact-fail': '/kontakt/chyba',
		'/contact-success': '/kontakt/dekujeme',
		'/insights': '/clanky',
		'/privacy-policy': '/ochrana-osobnich-udaju',
		'/references': '/reference',
		'/services/epd': '/sluzby/epd',
		'/services/epd-verification': '/sluzby/overeni-epd',
		'/terms-of-service': '/podminky-pouzivani',
	},
	ro: {
		'/contact': '/contact',
		'/contact-fail': '/contact/eroare',
		'/contact-success': '/contact/multumim',
		'/insights': '/ghiduri',
		'/privacy-policy': '/politica-de-confidentialitate',
		'/references': '/referinte',
		'/services/epd': '/servicii/epd',
		'/services/epd-verification': '/servicii/verificare-epd',
		'/terms-of-service': '/termeni-de-utilizare',
	},
	es: {
		'/contact': '/contacto',
		'/contact-fail': '/contacto/error',
		'/contact-success': '/contacto/gracias',
		'/insights': '/guias',
		'/privacy-policy': '/politica-de-privacidad',
		'/references': '/referencias',
		'/services/epd': '/servicios/epd',
		'/services/epd-verification': '/servicios/verificacion-epd',
		'/terms-of-service': '/terminos-de-uso',
	},
	sv: {
		'/contact': '/kontakt',
		'/contact-fail': '/kontakt/fel',
		'/contact-success': '/kontakt/tack',
		'/insights': '/guider',
		'/privacy-policy': '/integritetspolicy',
		'/references': '/referenser',
		'/services/epd': '/tjanster/epd',
		'/services/epd-verification': '/tjanster/epd-verifiering',
		'/terms-of-service': '/anvandarvillkor',
	},
};
