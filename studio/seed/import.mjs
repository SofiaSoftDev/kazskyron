/**
 * Первичное наполнение: переносит новости из seed/news.json в Sanity.
 * Запуск из папки studio (нужен вход в Sanity: `npx sanity login`):
 *   npx sanity exec seed/import.mjs --with-user-token
 * Повторный запуск перезаписывает эти же новости, дублей не будет.
 */
import {createReadStream, readFileSync} from 'node:fs'
import {basename} from 'node:path'
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2025-02-19'})
const items = JSON.parse(readFileSync(new URL('./news.json', import.meta.url), 'utf8'))
const photos = new URL('../../assets/', import.meta.url)

for (const item of items) {
  const file = new URL(item.image, photos)
  const asset = await client.assets.upload('image', createReadStream(file), {filename: basename(file.pathname)})
  await client.createOrReplace({
    _id: item._id,
    _type: 'news',
    title: {_type: 'localeString', ...item.title},
    publishedAt: item.publishedAt,
    category: {_type: 'localeString', ...item.category},
    cover: {
      _type: 'image',
      asset: {_type: 'reference', _ref: asset._id},
      alt: {_type: 'localeAlt', ...item.alt},
    },
    body: {_type: 'localeText', ...item.body},
    source: item.source,
  })
  console.log('✓', item._id)
}
