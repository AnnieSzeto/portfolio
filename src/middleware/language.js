export async function onRequest(context, next) {
    const { locals, cookies } = context;
    
    const currentLang = cookies.get('lang')?.value || 'en';
    
    let translations;
    try {
        const translationsModule = await import(`../../locales/${currentLang}.json`);
        translations = translationsModule.default || translationsModule;
    } catch (error) {
        console.warn(`Translation file not found for ${currentLang}, falling back to 'en'`);
        const fallbackModule = await import(`../../locales/en.json`);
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