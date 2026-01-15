import { sequence } from 'astro:middleware';
import { onRequest as languageMiddleware } from './language.js';

export const onRequest = sequence(languageMiddleware);