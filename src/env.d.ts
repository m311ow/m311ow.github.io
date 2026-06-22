/// <reference types="astro/client" />

declare module 'virtual:i18n' {
	export const t: (locale: string, key: string) => string;
	export const localePath: (locale: string, path: string) => string;
	export const switchLocalePath: (currentPath: string, targetLocale: string) => string;
	export const getLocaleFromPath: (pathname: string) => string;
	export const localized: <T>(field: Record<string, T>, locale: string) => T;
	export const getLocalizedSlug: (
		category: string,
		canonicalSlug: string,
		locale: string,
	) => string;
	export const getCanonicalSlug: (
		category: string,
		localizedSlug: string,
		locale: string,
	) => string | undefined;
	export const config: {
		defaultLocale: string;
		locales: string[];
		localeLabels: Record<string, string>;
		localeHtmlLang: Record<string, string>;
		translations: Record<string, unknown>;
		routeTranslations: Record<string, Record<string, string>>;
	};
	export const defaultLocale: string;
	export const locales: string[];
	export const localeLabels: Record<string, string>;
	export const localeHtmlLang: Record<string, string>;
}

declare namespace App {
	interface Locals {
		locale: string;
	}
}
