import { serverConfig } from '@config/server.js';

export async function onRequest(context, next) {
    const { locals, cookies } = context;
    
    const requestedLang = cookies.get('lang')?.value || serverConfig.languages.default;
    const currentLang = serverConfig.languages.supported.includes(requestedLang) 
        ? requestedLang 
        : serverConfig.languages.default;
    
    let translations;
    try {
        const translationsModule = await serverConfig.translations[currentLang]();
        translations = translationsModule.default || translationsModule;
    } catch (error) {
        console.warn(`Translation file not found for ${currentLang}, falling back to default`);
        const fallbackModule = await serverConfig.translations[serverConfig.languages.default]();
        translations = fallbackModule.default || fallbackModule;
    }
    
    // i18n function with parameter substitution
    locals.i18n = (callback, ...params) => {
        let value = callback();
        
        if (typeof value === 'string' && params.length) {
            return value.replace(/{(\d+)}/g, (_, i) => params[i] ?? '');
        }
        return value || '';
    };
    
    locals.lang = translations;
    locals.currentLang = currentLang;
    
    return next();
}