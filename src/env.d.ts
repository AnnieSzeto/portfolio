// /// <reference path="../.astro/types.d.ts" />
// /// <reference types="astro/client" />
// declare module '*.gql' {
//     const content: string;
//     export default content;
// }
declare namespace App {
        interface Locals {
        i18n: (callback: () => string, ...params: any[]) => string;
        lang: any;
        currentLang: string;
    }
    // interface Locals {
//         altitude: {
            // i18n: any;
            // commerce: any;
//             blog: any;
            // lang: any;
//             imagePrefix: string;
//             runtime: any;
//             createCacheKey: function;
//             locale: any;
//         };
//         host: string;
//         utils: any;
//         tenantProperties: any;
//         tenantConfig: any;
//         sessionSettings: {
//             currency: string;
//             country: string;
//         };
//         tenantInstance: any;
    // }
}

interface Window {
    i18n: (callback: () => string, ...params: any[]) => string;
    lang: any;
    currentLang: string;
    components: {
        modal: {
            open: (key: string, data: any) => void;
            close: () => void;
            key: string;
            data: any;
        };
    };
}