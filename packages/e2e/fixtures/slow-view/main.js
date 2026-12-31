import { activate as activateExtensionApi, registerView } from '@lvce-editor/api'

await activateExtensionApi()
registerView({
  // The test holds this lock while it checks the loading tab.
  async create() {
    await navigator.locks.request('test.slow-view', () => {})
    return {
      render() {
        return [{ childCount: 0, text: 'Slow view content', type: 12 }]
      },
    }
  },
  id: 'test.slow-view',
  kind: 'virtualDom',
})
