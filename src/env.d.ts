// /// <reference path="../.astro/types.d.ts" />
// /// <reference types="astro/client" />
// declare module '*.gql' {
//     const content: string;
//     export default content;
// }
// declare namespace App {
//     interface Locals {
//         altitude: {
//             i18n: any;
//             commerce: any;
//             blog: any;
//             lang: any;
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
//     }
// }

interface Window {
    components?: {
        modal?: {
            open: (key: string, data: any) => void;
            key: string;
            data: any;
            close: () => void;
        };
    };
}
