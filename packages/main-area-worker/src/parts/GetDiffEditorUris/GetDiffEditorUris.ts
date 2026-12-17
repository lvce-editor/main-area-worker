import type { EditorInput } from '../EditorInput/EditorInput.ts'

const diffPrefix = 'diff://'
const diffQueryPrefix = 'diff://?'
const inlineDiffPrefix = 'inline-diff://'
const diffSeparator = '<->'

const parseDiffUris = (content: string): readonly [string, string] | undefined => {
  // Matches the diff view, which splits at the first separator.
  const separatorIndex = content.indexOf(diffSeparator)
  if (separatorIndex === -1) {
    return undefined
  }
  return [content.slice(0, separatorIndex), content.slice(separatorIndex + diffSeparator.length)]
}

// Returns the left and right uris of a diff tab, including the
// `diff://left<->right` and `inline-diff://left<->right` uris opened by source control.
export const getDiffEditorUris = (editorInput: EditorInput | undefined): readonly [string, string] | undefined => {
  if (editorInput?.type === 'diff-editor') {
    return [editorInput.uriLeft, editorInput.uriRight]
  }
  if (editorInput?.type !== 'editor' || editorInput.forceText) {
    return undefined
  }
  const { uri } = editorInput
  if (uri.startsWith(inlineDiffPrefix)) {
    return parseDiffUris(uri.slice(inlineDiffPrefix.length))
  }
  if (uri.startsWith(diffPrefix) && !uri.startsWith(diffQueryPrefix)) {
    return parseDiffUris(uri.slice(diffPrefix.length))
  }
  return undefined
}
