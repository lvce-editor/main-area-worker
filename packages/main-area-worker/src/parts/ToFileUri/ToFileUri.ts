const windowsPathRegex = /^[A-Za-z]:[\\/]/

// Source control names working tree files by plain path, while editors can only read file uris.
// Uses the same unencoded form as the explorer, so that both open the same tab.
export const toFileUri = (uri: string): string => {
  if (windowsPathRegex.test(uri)) {
    return `file:///${uri.replaceAll('\\', '/')}`
  }
  return uri.startsWith('/') ? `file://${uri}` : uri
}
