import {defineCliConfig} from 'sanity/cli'

import {dataset, projectId} from './env'

/**
 * Командная строка Sanity: `npm run deploy` разворачивает редактор
 * по адресу https://kazskyron.sanity.studio.
 */
export default defineCliConfig({
  api: {projectId, dataset},
  studioHost: 'kazskyron',
  // Чтобы `npm run deploy` обновлял этот же редактор, а не спрашивал, какой
  deployment: {appId: 'foqpwyqai5g4f43rak1wva03', autoUpdates: false},
})
