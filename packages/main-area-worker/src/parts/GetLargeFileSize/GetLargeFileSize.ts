import type { EditorInput } from '../EditorInput/EditorInput.ts'
import * as ApplicationRpc from '../ApplicationRpc/ApplicationRpc.ts'
import * as Preferences from '../Preferences/Preferences.ts'

const defaultMaxFileSizeMb = 50
const bytesPerMegabyte = 1024 * 1024

const getMaxFileSize = async (): Promise<number> => {
  try {
    const configuredLimit = await Preferences.get('files.maxFileSizeMB')
    if (typeof configuredLimit === 'number' && Number.isFinite(configuredLimit) && configuredLimit > 0) {
      return configuredLimit * bytesPerMegabyte
    }
  } catch {
    // Older renderer workers do not expose this preference yet.
  }
  return defaultMaxFileSizeMb * bytesPerMegabyte
}

export const getLargeFileSize = async (
  editorInput: EditorInput,
  ...[forceOpen = false, applicationId, editorViewlet]: readonly [
    forceOpen?: boolean,
    applicationId?: string,
    editorViewlet?: Promise<{ readonly largeFileLimit?: number }>,
  ]
): Promise<number | undefined> => {
  if (forceOpen || editorInput.type !== 'editor') {
    return undefined
  }
  try {
    const [fileSize, maxFileSize, viewlet] = await Promise.all([
      ApplicationRpc.invoke(applicationId, 'FileSystem.getFileSize', editorInput.uri),
      getMaxFileSize(),
      editorViewlet,
    ])
    return typeof fileSize === 'number' && fileSize > (viewlet?.largeFileLimit ?? maxFileSize) ? fileSize : undefined
  } catch {
    // File systems without stat support should retain the existing open behavior.
    return undefined
  }
}
