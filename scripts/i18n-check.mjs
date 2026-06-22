import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defaultLocale, locales, routeTranslations } from '../src/i18n/config.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const i18nDir = path.join(root, 'src', 'i18n');
const routeKeys = [
	'/contact',
	'/contact-fail',
	'/contact-success',
	'/insights',
	'/privacy-policy',
	'/references',
	'/services/epd',
	'/services/epd-verification',
	'/terms-of-service',
];

function flattenKeys(value, prefix = '') {
	if (!value || typeof value !== 'object' || Array.isArray(value)) return [prefix];

	return Object.entries(value).flatMap(([key, child]) =>
		flattenKeys(child, prefix ? `${prefix}.${key}` : key),
	);
}

async function readJson(filePath) {
	return JSON.parse(await readFile(filePath, 'utf8'));
}

function formatList(items) {
	return items.length ? items.map((item) => `  - ${item}`).join('\n') : '  none';
}

const dictionaries = Object.fromEntries(
	await Promise.all(
		locales.map(async (locale) => [locale, await readJson(path.join(i18nDir, `${locale}.json`))]),
	),
);

const baseKeys = new Set(flattenKeys(dictionaries[defaultLocale]).filter(Boolean));
let hasError = false;

for (const locale of locales) {
	const localeKeys = new Set(flattenKeys(dictionaries[locale]).filter(Boolean));
	const missing = [...baseKeys].filter((key) => !localeKeys.has(key));
	const extra = [...localeKeys].filter((key) => !baseKeys.has(key));

	if (missing.length || extra.length) {
		hasError = true;
		console.error(`\n${locale}: translation key mismatch`);
		console.error(`missing:\n${formatList(missing)}`);
		console.error(`extra:\n${formatList(extra)}`);
	}
}

for (const locale of locales.filter((locale) => locale !== defaultLocale)) {
	const routes = routeTranslations[locale] || {};
	const missingRoutes = routeKeys.filter((route) => !routes[route]);
	const values = Object.values(routes);
	const duplicateRoutes = values.filter((route, index) => values.indexOf(route) !== index);

	if (missingRoutes.length || duplicateRoutes.length) {
		hasError = true;
		console.error(`\n${locale}: route translation issue`);
		console.error(`missing routes:\n${formatList(missingRoutes)}`);
		console.error(`duplicate localized routes:\n${formatList([...new Set(duplicateRoutes)])}`);
	}
}

if (hasError) {
	process.exitCode = 1;
} else {
	console.log(`i18n check passed for ${locales.length} locales.`);
}
