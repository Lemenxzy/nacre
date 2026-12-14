import { fileURLToPath } from 'node:url'
import { defineConfig } from 'astro/config'
import starlight from '@astrojs/starlight'
import { unified } from '@astrojs/markdown-remark'
import { apiTables } from './scripts/api-tables.mjs'
import { groups, pages, pageAliases, pagePath } from './src/catalog.mjs'
import { languages, language } from './src/language.ts'
import { paletteScript } from './scripts/site-tokens.mjs'

const translated = (label, ja, hk) => ({ en: label, ja, 'zh-hk': hk })
const links = (entries) => entries.map((page) => ({ slug: pagePath(page) }))
const componentGroups = Object.entries(groups).map(([label, en]) => ({
  label, translations: Object.fromEntries(languages.filter(item => item.path).map(({ path, lang }) => [path, language(lang).groupName(label, en)])), collapsed: true,
  items: links(pages.filter((page) => page.kind === 'component' && page.group === label)),
})).filter((group) => group.items.length)

const sidebar = [
  {
    label: '指南', translations: translated('Guides', 'ガイド', '指南'),
    items: links(pages.filter((page) => page.kind === 'guide' && page.key !== 'ai')),
  },
  { slug: 'guides/ai', label: 'AI 与 MCP', translations: translated('AI & MCP', 'AI と MCP', 'AI 與 MCP') },
  { slug: 'components', label: '组件目录', translations: translated('Component index', 'コンポーネント一覧', '元件目錄') },
  ...componentGroups,
]

export default defineConfig({
  site: process.env.NACRE_SITE_ORIGIN,
  trailingSlash: 'always',
  redirects: Object.fromEntries([...pageAliases].flatMap(([oldKey, key]) =>
    languages.map(({ lang }) => [language(lang).url('components/' + oldKey).slice(0, -1), language(lang).url('components/' + key)]))),
  markdown: { processor: unified({ rehypePlugins: [apiTables] }) },
  vite: { resolve: { alias: { '@site': fileURLToPath(new URL('./src/components', import.meta.url)) } } },
  integrations: [starlight({
    title: 'Nacre', locales: Object.fromEntries(languages.map(({ path, label, lang }) => [path || 'root', { label, lang }])),
    routeMiddleware: './src/route-data.ts',
    favicon: '/nacre.svg', credits: false, sidebar,
    head: [{ tag: 'script', content: paletteScript }],
    components: { Header: './src/components/Header.astro', PageTitle: './src/components/PageTitle.astro' },
    expressiveCode: {
      getBlockLocale: ({ file }) => [file.url?.pathname, file.path].some((path) => path?.split('/').some(part => part === 'en' || part === 'ja')) ? 'en' : 'zh-CN',
    },
    customCss: ['./src/styles/site.css', './src/styles/iphone.css'],
  })],
})
