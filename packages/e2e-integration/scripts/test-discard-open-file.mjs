import { execFileSync } from 'node:child_process'
import { access, cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const appRoot = resolve(process.argv[2])
const workerRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
const requireApp = createRequire(join(appRoot, 'package.json'))
const { _electron: electron, expect } = requireApp('@playwright/test')
const electronPath = process.env.LVCE_ELECTRON_PATH || requireApp('electron')
// Discarding moves untracked files to the trash, which on Linux needs a path on the same file system as the home
// directory. A temporary directory is often on another one.
await mkdir(join(workerRoot, '.tmp'), { recursive: true })
const profile = await mkdtemp(join(workerRoot, '.tmp', 'lvce-discard-open-file-'))
const evidence = process.env.LVCE_DISCARD_EVIDENCE_DIR
const workspace = join(profile, 'workspace')
const diagnostics = []
const deletedTabRegex = /\bMainTabDeleted\b/
const readErrorRegex = /failed to read|not found/i
const env = {
  ...process.env,
  LVCE_ROOT: appRoot,
  LVCE_SHARED_PROCESS_PATH: join(appRoot, 'packages/shared-process/src/sharedProcessMain.ts'),
  DEV: '1',
}
for (const key of ['CONFIG', 'DATA', 'CACHE', 'STATE']) env[`XDG_${key}_HOME`] = join(profile, key.toLowerCase())
let app
let page
const git = (...args) => execFileSync('git', ['-C', workspace, ...args])
const execute = (command, ...args) =>
  page.evaluate(
    async ({ command, args }) => {
      const script = [...document.querySelectorAll('script[type="module"]')].find((node) => node.src.includes('rendererProcessMain'))
      const renderer = await import(script.src)
      await renderer.ready
      return renderer.executeCommand(command, ...args)
    },
    { command, args },
  )
const capture = async (label) => {
  if (!evidence || !page) return
  await mkdir(evidence, { recursive: true })
  await page.screenshot({ path: join(evidence, `${label}.png`) })
  await writeFile(join(evidence, `${label}.html`), await page.locator('.Main').innerHTML())
}
const exists = (name) =>
  access(join(workspace, name)).then(
    () => true,
    () => false,
  )
const getItem = (name) => page.locator('.SourceControlItems .TreeItem', { hasText: name })
const discard = async (name) => {
  const item = getItem(name)
  await item.hover()
  await item.getByRole('button', { name: 'Discard', exact: true }).click()
  await expect(item).toHaveCount(0, { timeout: 15_000 })
}
const tabs = () => page.locator('.MainTab')
const selectedTab = () => page.locator('.MainTabSelected')
const verifyDeleted = async (title, content) => {
  await expect(selectedTab()).toHaveClass(deletedTabRegex)
  await expect(selectedTab().locator('.TabTitle')).toHaveText(`${title} (Deleted)`)
  await expect(selectedTab().locator('.TabTitle')).toHaveCSS('text-decoration-line', 'line-through')
  await expect(page.locator('.Main')).toContainText(content)
  await expect(page.locator('.Main')).not.toContainText(readErrorRegex)
}

try {
  await mkdir(workspace)
  git('init', '--initial-branch=main')
  git('config', 'user.name', 'LVCE E2E')
  git('config', 'user.email', 'lvce-e2e@example.test')
  await writeFile(join(workspace, 'modified.txt'), 'committed content')
  git('add', '.')
  git('commit', '-m', 'initial')
  await writeFile(join(workspace, 'modified.txt'), 'changed content')
  await writeFile(join(workspace, 'new-editor.txt'), 'new editor content')
  await writeFile(join(workspace, 'new-diff.txt'), 'new diff content')
  await mkdir(join(env.XDG_CONFIG_HOME, 'lvce-oss'), { recursive: true })
  await writeFile(
    join(env.XDG_CONFIG_HOME, 'lvce-oss/settings.json'),
    JSON.stringify({
      'sessionReplay.enabled': false,
      'window.titleBarStyle': 'native',
      'git.confirmDiscard': false,
      'editor.fontFamily': 'monospace',
    }),
  )
  if (process.env.LVCE_DISCARD_USE_PUBLISHED_WORKER !== '1') {
    await cp(join(workerRoot, '.tmp/dist/dist'), join(appRoot, 'packages/renderer-worker/node_modules/@lvce-editor/main-area-worker/dist'), {
      recursive: true,
    })
  }
  app = await electron.launch({
    executablePath: electronPath,
    args: ['--no-sandbox', `--user-data-dir=${join(profile, 'chromium')}`, join(appRoot, 'packages/main-process'), workspace],
    env,
    timeout: 90_000,
  })
  page = await app.firstWindow()
  page.on('console', (message) => diagnostics.push(message.text()))
  page.on('pageerror', (error) => diagnostics.push(String(error)))
  await expect(page.locator('.StatusBarItem[name="git.showBranchPicker"]')).toHaveText('main', { timeout: 90_000 })
  await page.locator('.ActivityBarItem[title^="Source Control"]').click()
  await expect(getItem('modified.txt')).toBeVisible({ timeout: 30_000 })

  // Discarding a modified file replaces its open diff with a normal editor that shows the committed content.
  await getItem('modified.txt').click()
  await expect(selectedTab().locator('.TabTitle')).toHaveText('modified.txt (Working Tree)')
  await expect(page.locator('.Main')).toContainText('changed content')
  await discard('modified.txt')
  expect(await readFile(join(workspace, 'modified.txt'), 'utf8')).toBe('committed content')
  await expect(selectedTab().locator('.TabTitle')).toHaveText('modified.txt')
  await expect(page.locator('.Main .Editor')).toContainText('committed content')
  await expect(tabs()).toHaveCount(1)
  await capture('modified-diff')

  // Discarding an untracked file deletes it. Its open editor keeps the last content and is marked as deleted.
  await execute('Main.openUri', pathToFileURL(join(workspace, 'new-editor.txt')).toString())
  await expect(page.locator('.Main .Editor')).toContainText('new editor content')
  await discard('new-editor.txt')
  expect(await exists('new-editor.txt')).toBe(false)
  await verifyDeleted('new-editor.txt', 'new editor content')
  await expect(tabs()).toHaveCount(2)
  await capture('untracked-editor')

  // The same applies to its open diff.
  await getItem('new-diff.txt').click()
  await expect(selectedTab().locator('.TabTitle')).toHaveText('new-diff.txt (Working Tree)')
  await expect(page.locator('.Main')).toContainText('new diff content')
  await discard('new-diff.txt')
  expect(await exists('new-diff.txt')).toBe(false)
  await verifyDeleted('new-diff.txt (Working Tree)', 'new diff content')
  await expect(tabs()).toHaveCount(3)
  await expect(page.locator('.MainTabDeleted')).toHaveCount(2)
  await capture('untracked-diff')
  console.log('PASS discarding open files shows restored content and keeps deleted files open')
} catch (error) {
  await capture('failed').catch(() => {})
  throw error
} finally {
  if (evidence) {
    await mkdir(evidence, { recursive: true })
    await writeFile(join(evidence, 'console.json'), JSON.stringify(diagnostics, null, 2))
  }
  if (app) {
    await app.evaluate(({ app }) => app.exit(0)).catch(() => {})
    await app.close().catch(() => {})
  }
  await rm(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
}
