import {defineCliConfig} from 'sanity/cli'

import {dataset, projectId} from './env'

/**
 * Командная строка Sanity: `npm run deploy` разворачивает редактор
 * по адресу https://kazskyron.sanity.studio.
 */
export default defineCliConfig({
  api: {projectId, dataset},
  studioHost: 'kazskyron',
})
