import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.main-area-heap-snapshot-file-limit'

export const test: Test = async ({ Command, Editor, expect, FileSystem, Locator, Main, Settings }) => {
  const tmpDir = await FileSystem.getTmpDir()
  const uri = `${tmpDir}/root-only.heapsnapshot`
  const snapshot = JSON.stringify({
    edges: [],
    nodes: [0, 0, 0, 0],
    snapshot: {
      meta: {
        edge_fields: ['type', 'name_or_index', 'to_node'],
        edge_types: [['property']],
        node_fields: ['type', 'name', 'self_size', 'edge_count'],
        node_types: [['synthetic']],
      },
    },
    strings: ['(GC roots)'],
  })
  await FileSystem.writeFile(uri, snapshot)
  await Settings.update({ 'editor.fontFamily': 'monospace', 'files.maxFileSizeMB': 0.0001 })
  await Main.openUri(uri)

  const warning = Locator('.EditorContentLargeFile')
  await expect(Locator('.HeapSnapshotView')).toBeVisible()
  await expect(Locator('.HeapSnapshotMetadataValue').nth(1)).toHaveText('1')
  await expect(warning).toBeHidden()

  await Command.execute('Main.reopenEditorWith', 'editor')
  await expect(warning).toContainText('The file is not displayed in the text editor because it is very large')
  await expect(warning).toContainText('Configure Limit')
  await Command.execute('Main.handleClickAction', 'open-large-file')
  await expect(warning).toBeHidden()
  await Editor.shouldHaveText(snapshot)
}
