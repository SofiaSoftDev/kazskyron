import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'

import {dataset, projectId} from './env'
import {schemaTypes} from './schema'

/**
 * Редактор новостей KAZSKYRON. Живёт отдельно от сайта, по адресу
 * https://kazskyron.sanity.studio. Сайт статичный (GitHub Pages),
 * новости он подгружает в браузере из этого проекта — см. assets/news.js.
 */
export default defineConfig({
  name: 'kazskyron',
  title: 'KAZSKYRON — новости',
  projectId,
  dataset,
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Содержимое')
          .items([S.documentTypeListItem('news').title('Новости')]),
    }),
  ],
  schema: {types: schemaTypes},
})
