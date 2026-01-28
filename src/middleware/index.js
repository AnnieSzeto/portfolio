import { sequence } from 'astro:middleware';
import { onRequest as languageMiddleware } from './language.js';
import { onRequest as cspMiddleware } from './csp.js';

export const onRequest = sequence(languageMiddleware, cspMiddleware);
