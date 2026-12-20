// Source control opens diffs as `diff://<left><-><right>`, where the left side names the
// HEAD version instead of embedding its content:
// diff://scm://?provider=git&group=working-tree&ref=HEAD&root=/repo&file=src/a.ts<->/repo/src/a.ts
// The right side is the working tree file, or `untitled://` for a deleted file.
const diffPrefix = 'diff://'
const sourceControlPrefix = 'scm://'
const diffSeparator = '<->'
const untitledPrefix = 'untitled://'
const indexGroupId = 'index'

export interface SourceControlUri {
  readonly file: string
  readonly groupId: string
  readonly providerId: string
  readonly ref: string
  readonly root: string
}

export interface SourceControlDiffUri {
  readonly left: SourceControlUri
  readonly uriRight: string
}

export const isSourceControlUri = (uri: string): boolean => {
  return uri.startsWith(sourceControlPrefix)
}

export const parseSourceControlUri = (uri: string): SourceControlUri => {
  const queryIndex = uri.indexOf('?')
  const params = new URLSearchParams(queryIndex === -1 ? '' : uri.slice(queryIndex + 1))
  return {
    file: params.get('file') || '',
    groupId: params.get('group') || '',
    providerId: params.get('provider') || '',
    ref: params.get('ref') || '',
    root: params.get('root') || '',
  }
}

export const parseSourceControlDiffUri = (uri: string): SourceControlDiffUri | undefined => {
  if (!uri.startsWith(diffPrefix + sourceControlPrefix)) {
    return undefined
  }
  const content = uri.slice(diffPrefix.length)
  const separatorIndex = content.indexOf(diffSeparator)
  const uriLeft = separatorIndex === -1 ? content : content.slice(0, separatorIndex)
  const uriRight = separatorIndex === -1 ? '' : content.slice(separatorIndex + diffSeparator.length)
  const left = parseSourceControlUri(uriLeft)
  if (!left.file) {
    return undefined
  }
  return { left, uriRight }
}

export const getSourceControlDiffPath = ({ left }: SourceControlDiffUri): string => {
  return left.root ? `${left.root}/${left.file}` : left.file
}

// Matches the version descriptions of VS Code's git diff editors.
export const getSourceControlDiffDescription = ({ left, uriRight }: SourceControlDiffUri): string => {
  if (!uriRight || uriRight.startsWith(untitledPrefix)) {
    return 'Deleted'
  }
  if (left.groupId === indexGroupId) {
    return 'Index'
  }
  return 'Working Tree'
}
