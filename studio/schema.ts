import {defineField, defineType} from 'sanity'

/**
 * Новость сайта KAZSKYRON.
 *
 * Перевод хранится в полях одной новости (ru, kz, en): у новости одна дата
 * и одна картинка, а заголовок и текст — на трёх языках. Обязателен только
 * русский; если казахского или английского нет, сайт покажет русский.
 */
const LANGS = [
  {name: 'ru', title: 'Русский'},
  {name: 'kz', title: 'Қазақша'},
  {name: 'en', title: 'English'},
]

const localeString = defineType({
  name: 'localeString',
  title: 'Строка на трёх языках',
  type: 'object',
  options: {collapsible: false},
  fields: LANGS.map((lang) =>
    defineField({
      name: lang.name,
      title: lang.title,
      type: 'string',
      validation: lang.name === 'ru' ? (rule) => rule.required() : undefined,
    }),
  ),
})

const localeText = defineType({
  name: 'localeText',
  title: 'Текст на трёх языках',
  type: 'object',
  fields: LANGS.map((lang) =>
    defineField({
      name: lang.name,
      title: lang.title,
      type: 'text',
      rows: 10,
      validation: lang.name === 'ru' ? (rule) => rule.required() : undefined,
    }),
  ),
})

const localeAlt = defineType({
  name: 'localeAlt',
  title: 'Описание картинки',
  type: 'object',
  fields: LANGS.map((lang) => defineField({name: lang.name, title: lang.title, type: 'string'})),
})

const news = defineType({
  name: 'news',
  title: 'Новость',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Заголовок',
      type: 'localeString',
    }),
    defineField({
      name: 'publishedAt',
      title: 'Дата',
      description: 'По ней новости идут на сайте: сначала самые свежие.',
      type: 'date',
      options: {dateFormat: 'DD.MM.YYYY'},
      initialValue: () => new Date().toISOString().slice(0, 10),
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'category',
      title: 'Метка на картинке',
      description: 'Одно-два слова: «Доставка», «Производство», «Набор в группу».',
      type: 'localeString',
    }),
    defineField({
      name: 'cover',
      title: 'Картинка',
      description: 'Горизонтальная, лучше 16:9, от 1200 пикселей в ширину.',
      type: 'image',
      options: {hotspot: true},
      fields: [
        defineField({
          name: 'alt',
          title: 'Что на картинке',
          description: 'Для тех, кто слушает сайт программой чтения с экрана.',
          type: 'localeAlt',
        }),
      ],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'body',
      title: 'Текст',
      description: 'Абзацы разделяйте пустой строкой. На сайте текст раскрывается по кнопке «Читать».',
      type: 'localeText',
    }),
    defineField({
      name: 'source',
      title: 'Источник',
      description: 'Если новость пересказывает статью — название издания и ссылка. Можно оставить пустым.',
      type: 'object',
      options: {columns: 2},
      fields: [
        defineField({name: 'name', title: 'Название', type: 'string'}),
        defineField({
          name: 'url',
          title: 'Ссылка',
          type: 'url',
          validation: (rule) => rule.uri({scheme: ['http', 'https']}),
        }),
      ],
    }),
  ],
  orderings: [
    {title: 'Сначала новые', name: 'publishedAtDesc', by: [{field: 'publishedAt', direction: 'desc'}]},
  ],
  preview: {
    select: {title: 'title.ru', date: 'publishedAt', media: 'cover'},
    prepare: ({title, date, media}) => ({
      title,
      subtitle: date ? date.split('-').reverse().join('.') : 'без даты',
      media,
    }),
  },
})

export const schemaTypes = [localeString, localeText, localeAlt, news]
