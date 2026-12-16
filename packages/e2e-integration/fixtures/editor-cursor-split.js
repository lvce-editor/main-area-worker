export const setup = async ({ Command, FileSystem, Main, Workspace }, direction) => {
  const tmpDir = await FileSystem.getTmpDir()
  const uri = `${tmpDir}/cursor.js`
  await FileSystem.writeFile(uri, Array.from({ length: 100 }, (_, index) => `${String(index).padStart(3, '0')}:0123456789`).join('\n'))
  await Workspace.setPath(tmpDir)
  await Main.openUri(uri)
  if (direction) {
    await Command.execute(`Main.split${direction}`)
    if (direction !== 'Right') {
      // Split right already opens a copy of the active editor in the new group.
      await Main.openUri({ uri, reuseExisting: false })
    }
  }
}
