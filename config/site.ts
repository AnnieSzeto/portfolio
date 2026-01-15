// config/site.js
export default {
  domain: "example.com",
  languages: {
    default: 'en',
    supported: ['en', 'cn', 'hk']
  },
  translations: {
    en: () => import('../locales/en.json'),
    cn: () => import('../locales/cn.json'),
    hk: () => import('../locales/hk.json')
  }
}