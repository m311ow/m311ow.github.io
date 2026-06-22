import { defineMiddleware } from 'astro:middleware';
import { getLocaleFromPath } from 'virtual:i18n';

export const onRequest = defineMiddleware((context, next) => {
	context.locals.locale = getLocaleFromPath(context.url.pathname);
	return next();
});
