type I18nFunction = (callback: () => string, ...params: any[]) => string;

export const useI18n = (serverI18n: I18nFunction, serverLang: any) => {
    return {
        i18n: typeof window === 'undefined' ? serverI18n : window.i18n,
        lang: typeof window === 'undefined' ? serverLang : window.lang
    };
};