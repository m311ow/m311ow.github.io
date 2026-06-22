// @ts-check
import { defineConfig } from "astro/config";
import {
  defaultLocale,
  locales,
  routeTranslations,
} from "./src/i18n/config.mjs";

function virtualI18nPlugin() {
  const virtualModuleId = "virtual:i18n";
  const resolvedVirtualModuleId = "\0virtual:i18n";

  return {
    name: "virtual-i18n",
    resolveId(id) {
      if (id === virtualModuleId) return resolvedVirtualModuleId;
      return null;
    },
    load(id) {
      if (id !== resolvedVirtualModuleId) return null;

      return `
import { defaultLocale, localeHtmlLang, localeLabels, locales, routeTranslations } from '/src/i18n/config.mjs';
import cs from '/src/i18n/cs.json';
import en from '/src/i18n/en.json';
import es from '/src/i18n/es.json';
import ro from '/src/i18n/ro.json';
import sk from '/src/i18n/sk.json';
import sv from '/src/i18n/sv.json';

const translations = { en, sk, cs, ro, es, sv };
const config = { defaultLocale, locales, localeLabels, localeHtmlLang, translations, routeTranslations };

const trimSlashes = (value) => value.replace(/^\\/+|\\/+$/g, '');
const splitPath = (pathname) => trimSlashes(pathname).split('/').filter(Boolean);

function getLocaleFromPath(pathname) {
	const [first] = splitPath(pathname);
	return locales.includes(first) ? first : defaultLocale;
}

function withoutLocale(pathname) {
	const parts = splitPath(pathname);
	if (locales.includes(parts[0])) parts.shift();
	return '/' + parts.join('/');
}

function normalizePath(pathname) {
	const clean = withoutLocale(pathname || '/').replace(/\\/$/, '');
	return clean || '/';
}

function routeMap(locale) {
	return routeTranslations[locale] || {};
}

function canonicalizePath(pathname, locale = getLocaleFromPath(pathname)) {
	const clean = normalizePath(pathname);
	const entries = Object.entries(routeMap(locale));
	const direct = entries.find(([, localized]) => localized === clean);
	if (direct) return direct[0];
	const nested = entries
		.filter(([, localized]) => clean.startsWith(localized + '/'))
		.sort((a, b) => b[1].length - a[1].length)[0];
	if (nested) return nested[0] + clean.slice(nested[1].length);
	return clean;
}

function localizePathname(locale, pathname) {
	const canonical = canonicalizePath(pathname, defaultLocale);
	const entries = Object.entries(routeMap(locale));
	const direct = routeMap(locale)[canonical];
	if (direct) return direct;
	const nested = entries
		.filter(([source]) => canonical.startsWith(source + '/'))
		.sort((a, b) => b[0].length - a[0].length)[0];
	if (nested) return nested[1] + canonical.slice(nested[0].length);
	return canonical;
}

function localePath(locale, path) {
	const [pathname, hash = ''] = path.split('#');
	const cleanPath = localizePathname(locale, pathname || '/');
	const prefix = locale === defaultLocale ? '' : '/' + locale;
	const localized = cleanPath === '/' ? prefix || '/' : prefix + cleanPath;
	return hash ? localized + '#' + hash : localized;
}

function switchLocalePath(currentPath, targetLocale) {
	const [pathname, hash = ''] = currentPath.split('#');
	const sourceLocale = getLocaleFromPath(pathname || '/');
	const canonical = canonicalizePath(pathname || '/', sourceLocale);
	const localized = localePath(targetLocale, canonical);
	return hash ? localized + '#' + hash : localized;
}

function t(locale, key) {
	const dictionary = translations[locale] || translations[defaultLocale] || {};
	const fallback = translations[defaultLocale] || {};
	const value = key.split('.').reduce((result, part) => result?.[part], dictionary);
	const fallbackValue = key.split('.').reduce((result, part) => result?.[part], fallback);
	return value ?? fallbackValue ?? key;
}

function localized(field, locale) {
	return field?.[locale] ?? field?.[defaultLocale];
}

function getLocalizedSlug(_category, canonicalSlug) {
	return canonicalSlug;
}

function getCanonicalSlug(_category, localizedSlug) {
	return localizedSlug;
}

export { config, defaultLocale, getCanonicalSlug, getLocaleFromPath, getLocalizedSlug, localeHtmlLang, localeLabels, localePath, locales, localized, switchLocalePath, t };
`;
    },
  };
}

function localizedRoutesIntegration() {
  const localizedRoutes = [
    { pattern: "", entrypoint: "src/pages/index.astro" },
    { pattern: "contact", entrypoint: "src/pages/contact.astro" },
    { pattern: "contact-fail", entrypoint: "src/pages/contact-fail.astro" },
    {
      pattern: "contact-success",
      entrypoint: "src/pages/contact-success.astro",
    },
    { pattern: "insights", entrypoint: "src/pages/insights/index.astro" },
    {
      pattern: "insights/[slug]",
      entrypoint: "src/pages/insights/[slug].astro",
    },
    { pattern: "references", entrypoint: "src/pages/references.astro" },
    { pattern: "services/epd", entrypoint: "src/pages/services/epd.astro" },
    {
      pattern: "services/epd-verification",
      entrypoint: "src/pages/services/epd-verification.astro",
    },
  ];

  return {
    name: "localized-routes",
    hooks: {
      "astro:config:setup"({ injectRoute }) {
        for (const locale of locales.filter(
          (locale) => locale !== defaultLocale,
        )) {
          for (const route of localizedRoutes) {
            const canonicalPattern = route.pattern ? `/${route.pattern}` : "/";
            const translatedPattern = localizePattern(locale, canonicalPattern);
            injectRoute({
              pattern: `/${locale}${translatedPattern === "/" ? "" : translatedPattern}`,
              entrypoint: route.entrypoint,
            });
          }
        }
      },
    },
  };
}

function localizePattern(locale, canonicalPattern) {
  const map = routeTranslations[locale] || {};
  const direct = map[canonicalPattern];
  if (direct) return direct;
  const nested = Object.entries(map)
    .filter(([source]) => canonicalPattern.startsWith(`${source}/`))
    .sort((a, b) => b[0].length - a[0].length)[0];
  if (!nested) return canonicalPattern;
  return nested[1] + canonicalPattern.slice(nested[0].length);
}

export default defineConfig({
  site: "https://m311ow.github.io/",
  integrations: [localizedRoutesIntegration()],
  i18n: {
    defaultLocale,
    locales,
    routing: {
      prefixDefaultLocale: false,
      redirectToDefaultLocale: false,
    },
  },
  vite: {
    plugins: [virtualI18nPlugin()],
  },
});
