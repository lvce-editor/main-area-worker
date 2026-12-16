import type { MainAreaState } from '../MainAreaState/MainAreaState.ts'

const state = {
  lastUntitledId: 0,
}

const getOpenUris = (mainAreaState: MainAreaState): ReadonlySet<string | undefined> => {
  return new Set(mainAreaState.layout.groups.flatMap((group) => group.tabs.map((tab) => tab.uri)))
}

// Editors with the same uri share one document. Every new file needs its own uri, otherwise
// it would start with (and keep mirroring) the text of another untitled editor.
export const createUntitledUri = (mainAreaState: MainAreaState): string => {
  const openUris = getOpenUris(mainAreaState)
  let uri: string
  do {
    state.lastUntitledId++
    uri = `untitled:///${state.lastUntitledId}`
  } while (openUris.has(uri))
  return uri
}
