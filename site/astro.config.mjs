import { fileURLToPath } from 'node:url'
import { defineConfig } from 'astro/config'
import starlight from '@astrojs/starlight'
import { unified } from '@astrojs/markdown-remark'
import { apiTables } from './scripts/api-tables.mjs'
import { groups, pages, pageAliases, pagePath } from './src/catalog.mjs'
import { paletteScript } from './scripts/site-tokens.mjs'

const sidebar = Object.entries(groups).map(([label, en]) => ({
  label, translations: { en }, collapsed: label !== '开始',
  items: pages.filter((page) => page.group === label).map((page) => ({ slug: pagePath(page) })),
})).filter((group) => group.items.length)

export default defineConfig({
  site: process.env.NACRE_SITE_ORIGIN,
  trailingSlash: 'always',
  redirects: Object.fromEntries([...pageAliases].flatMap(([oldKey, key]) =>
    ['', '/en'].map((prefix) => [`${prefix}/components/${oldKey}`, `${prefix}/components/${key}/`]))),
  markdown: { processor: unified({ rehypePlugins: [apiTables] }) },
  vite: { resolve: { alias: { '@site': fileURLToPath(new URL('./src/components', import.meta.url)) } } },
  integrations: [starlight({
    title: 'Nacre', locales: { root: { label: '简体中文', lang: 'zh-CN' }, en: { label: 'English', lang: 'en' } },
    routeMiddleware: './src/route-data.ts',
    favicon: '/nacre.svg', credits: false, sidebar,
    head: [{ tag: 'script', content: paletteScript }],
    components: { Header: './src/components/Header.astro', PageTitle: './src/components/PageTitle.astro' },
    expressiveCode: {
      getBlockLocale: ({ file }) => [file.url?.pathname, file.path].some((path) => path?.split('/').includes('en')) ? 'en' : 'zh-CN',
    },
    customCss: ['./src/styles/site.css', './src/styles/iphone.css'],
  })],
})
