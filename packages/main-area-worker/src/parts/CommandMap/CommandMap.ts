import { terminate } from '@lvce-editor/viewlet-registry'
import type { Bounds } from '../GetEditorGroupBounds/GetEditorGroupBounds.ts'
import type { MainAreaState, SplitDirection } from '../MainAreaState/MainAreaState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import { closeActiveEditor } from '../CloseActiveEditor/CloseActiveEditor.ts'
import { closeAll } from '../CloseAll/CloseAll.ts'
import { closeAllAndSave } from '../CloseAllAndSave/CloseAllAndSave.ts'
import { closeAllCommand } from '../CloseAllCommand/CloseAllCommand.ts'
import { closeEditorGroup } from '../CloseEditorGroup/CloseEditorGroup.ts'
import { closeFocusedTab } from '../CloseFocusedTab/CloseFocusedTab.ts'
import { closeOtherTabs } from '../CloseOtherTabs/CloseOtherTabs.ts'
import { closeSaved } from '../CloseSaved/CloseSaved.ts'
import { closeTabsByUris } from '../CloseTabsByUris/CloseTabsByUris.ts'
import { closeTabsRight } from '../CloseTabsRight/CloseTabsRight.ts'
import { copyBreadcrumbsPath } from '../CopyBreadcrumbsPath/CopyBreadcrumbsPath.ts'
import { copyIntoNewWindow } from '../CopyIntoNewWindow/CopyIntoNewWindow.ts'
import { copyPath } from '../CopyPath/CopyPath.ts'
import { copyRelativePath } from '../CopyRelativePath/CopyRelativePath.ts'
import * as MainArea from '../Create/Create.ts'
import { diff2 } from '../Diff2/Diff2.ts'
import { dispose } from '../Dispose/Dispose.ts'
import { focus } from '../Focus/Focus.ts'
import { focusNextTab } from '../FocusNextTab/FocusNextTab.ts'
import { focusPreviousTab } from '../FocusPreviousTab/FocusPreviousTab.ts'
import { getActiveEditorUid } from '../GetActiveEditorUid/GetActiveEditorUid.ts'
import { getComponentDom } from '../GetComponentDom/GetComponentDom.ts'
import { getComponentState } from '../GetComponentState/GetComponentState.ts'
import { getMenuIds } from '../GetMenuIds/GetMenuIds.ts'
import * as HandleClick from '../HandleClick/HandleClick.ts'
import { handleClickActionWithContext } from '../HandleClickAction/HandleClickAction.ts'
import { handleClickCloseTab } from '../HandleClickCloseTab/HandleClickCloseTab.ts'
import { handleClickTab } from '../HandleClickTab/HandleClickTab.ts'
import { handleClickTogglePreview } from '../HandleClickTogglePreview/HandleClickTogglePreview.ts'
import { handleClickUnpinTab } from '../HandleClickUnpinTab/HandleClickUnpinTab.ts'
import { handleContextMenu } from '../HandleContextMenu/HandleContextMenu.ts'
import { handleDoubleClick } from '../HandleDoubleClick/HandleDoubleClick.ts'
import { handleDragLeave } from '../HandleDragLeave/HandleDragLeave.ts'
import { handleDragOver } from '../HandleDragOver/HandleDragOver.ts'
import { handleDragStart } from '../HandleDragStart/HandleDragStart.ts'
import { handleDrop } from '../HandleDrop/HandleDrop.ts'
import { handleEditorTitleChangeWithContext } from '../HandleEditorTitleChange/HandleEditorTitleChange.ts'
import { handleHeaderDoubleClick } from '../HandleHeaderDoubleClick/HandleHeaderDoubleClick.ts'
import { handleIconThemeChange } from '../HandleIconThemeChange/HandleIconThemeChange.ts'
import * as HandleMessagePort from '../HandleMessagePort/HandleMessagePort.ts'
import { handleModifiedStatusChangeWithContext } from '../HandleModifiedStatusChange/HandleModifiedStatusChange.ts'
import { handleResize } from '../HandleResize/HandleResize.ts'
import { handleSashCornerPointerDown } from '../HandleSashCornerPointerDown/HandleSashCornerPointerDown.ts'
import { handleSashCornerPointerMove } from '../HandleSashCornerPointerMove/HandleSashCornerPointerMove.ts'
import { handleSashCornerPointerUp } from '../HandleSashCornerPointerUp/HandleSashCornerPointerUp.ts'
import { handleSashPointerDown } from '../HandleSashPointerDown/HandleSashPointerDown.ts'
import { handleSashPointerMove } from '../HandleSashPointerMove/HandleSashPointerMove.ts'
import { handleSashPointerUp } from '../HandleSashPointerUp/HandleSashPointerUp.ts'
import { handleTabContextMenu } from '../HandleTabContextMenu/HandleTabContextMenu.ts'
import { handleTabDragOver, handleTabsDragOver } from '../HandleTabDragOver/HandleTabDragOver.ts'
import { handleTabKeyDown } from '../HandleTabKeyDown/HandleTabKeyDown.ts'
import { handleTabsWheel } from '../HandleTabsWheel/HandleTabsWheel.ts'
import { handleUriChangeWithContext } from '../HandleUriChange/HandleUriChange.ts'
import { handleWorkspaceChange } from '../HandleWorkspaceChange/HandleWorkspaceChange.ts'
import { handleWorkspaceRefreshWithContext } from '../HandleWorkspaceRefresh/HandleWorkspaceRefresh.ts'
import { hasActiveTextEditor } from '../HasActiveTextEditor/HasActiveTextEditor.ts'
import { hasDirtyTabs } from '../HasDirtyTabs/HasDirtyTabs.ts'
import { hasOpenTextEditor } from '../HasOpenTextEditor/HasOpenTextEditor.ts'
import { configure as configureIds } from '../Id/Id.ts'
import { initialize } from '../Initialize/Initialize.ts'
import * as LoadContent from '../LoadContent/LoadContent.ts'
import { loadContentLater } from '../LoadContent/LoadContentLater.ts'
import { loadContentShell } from '../LoadContent/LoadContentShell.ts'
import { get, getCommandIds, set, wrapAsyncCommand, wrapGetter, wrapSerialAsyncCommand, wrapSerialCommand } from '../MainAreaStates/MainAreaStates.ts'
import { getMenuEntries } from '../MenuEntries/MenuEntries.ts'
import { moveEditorInDirectionAndResize } from '../MoveEditorInDirection/MoveEditorInDirection.ts'
import { moveIntoNewWindow } from '../MoveIntoNewWindow/MoveIntoNewWindow.ts'
import { newFile } from '../NewFile/NewFile.ts'
import { newWindow } from '../NewWindow/NewWindow.ts'
import { openInputWithContext } from '../OpenInput/OpenInput.ts'
import { openUriWithContext } from '../OpenUri/OpenUri.ts'
import { openUrisInThreeColumnsWithContext, openUrisWithContext } from '../OpenUris/OpenUris.ts'
import { refresh } from '../Refresh/Refresh.ts'
import { render2 } from '../Render2/Render2.ts'
import { renderEventListeners } from '../RenderEventListeners/RenderEventListeners.ts'
import { reopenEditorWith } from '../ReopenEditorWith/ReopenEditorWith.ts'
import { resetPointerDown } from '../ResetPointerDown/ResetPointerDown.ts'
import * as Resize from '../Resize/Resize.ts'
import { restoreClosedTab } from '../RestoreClosedTab/RestoreClosedTab.ts'
import * as Save from '../Save/Save.ts'
import { saveState } from '../SaveState/SaveState.ts'
import { selectTab } from '../SelectTab/SelectTab.ts'
import { setComponentState } from '../SetComponentState/SetComponentState.ts'
import {
  flipLayout,
  setEditorLayoutGrid,
  setEditorLayoutSingle,
  setEditorLayoutThreeColumns,
  setEditorLayoutThreeRows,
  setEditorLayoutTwoColumns,
  setEditorLayoutTwoColumnsBottom,
  setEditorLayoutTwoRows,
  setEditorLayoutTwoRowsRight,
} from '../SetEditorLayout/SetEditorLayout.ts'
import { setTabIcon } from '../SetTabIcon/SetTabIcon.ts'
import { setTabPinned } from '../SetTabPinned/SetTabPinned.ts'
import { splitDown } from '../SplitDown/SplitDown.ts'
import { splitEditorGroupAndResize } from '../SplitEditorGroupAndResize/SplitEditorGroupAndResize.ts'
import { splitEditorInDirection } from '../SplitEditorInDirection/SplitEditorInDirection.ts'
import { splitLeft } from '../SplitLeft/SplitLeft.ts'
import { splitRight } from '../SplitRight/SplitRight.ts'
import { splitRightAndCopy } from '../SplitRightAndCopy/SplitRightAndCopy.ts'
import { splitUp } from '../SplitUp/SplitUp.ts'
import { handlePanelDrop, handleTerminalExit } from '../TerminalTransfer/TerminalTransfer.ts'
import { withEditorGroupResize } from '../WithEditorGroupResize/WithEditorGroupResize.ts'

const pendingLoads = new Map<number, Promise<void>>()
const loadContent = wrapSerialCommand(LoadContent.loadContent)

const closeAllAndRenderTabs = wrapSerialCommand((state) => closeAllCommand(closeAll, state))
const closeAllAndSaveAndRender = wrapSerialCommand((state) => closeAllCommand(closeAllAndSave, state))
// Tabs removed by these commands must also dispose their editors. A leaked editor keeps its
// document alive, and a later editor for the same uri would start with that stale text.
const closeEditorGroupAndDispose = wrapSerialCommand((state, groupId: number) =>
  closeAllCommand((current) => closeEditorGroup(current, groupId), state),
)
const closeOthersAndDispose = wrapSerialCommand((state, groupId?: number) => closeAllCommand((current) => closeOtherTabs(current, groupId), state))
const closeSavedAndDispose = wrapSerialCommand((state) => closeAllCommand(closeSaved, state))
const closeTabsRightAndDispose = wrapSerialCommand((state, groupId?: number, tabId?: number) =>
  closeAllCommand((current) => closeTabsRight(current, groupId, tabId), state),
)

const moveEditor = (direction: SplitDirection) =>
  wrapSerialCommand((state, groupId?: number, tabId?: number) => moveEditorInDirectionAndResize(state, direction, groupId, tabId))
const splitEditor = (direction: SplitDirection) =>
  wrapSerialAsyncCommand((context, groupId?: number, tabId?: number) => splitEditorInDirection(context, direction, groupId, tabId))

const splitDownAndResize = wrapSerialCommand((state, groupId?: number) => splitEditorGroupAndResize(state, splitDown, groupId))
const splitLeftAndResize = wrapSerialCommand((state, groupId?: number) => splitEditorGroupAndResize(state, splitLeft, groupId))
// Like VS Code's "New Editor Group to the Right": adds an empty group without copying the active tab.
const newGroupRightAndResize = wrapSerialCommand((state, groupId?: number) => splitEditorGroupAndResize(state, splitRight, groupId))
const splitRightAndCopyTab = wrapSerialAsyncCommand(splitRightAndCopy)
const splitUpAndResize = wrapSerialCommand((state, groupId?: number) => splitEditorGroupAndResize(state, splitUp, groupId))

const loadContentTracked = async (uid: number, ...args: readonly unknown[]): Promise<void> => {
  const loading = loadContent(uid, ...args)
  pendingLoads.set(uid, loading)
  try {
    await loading
  } finally {
    if (pendingLoads.get(uid) === loading) {
      pendingLoads.delete(uid)
    }
  }
}

const resize = async (uid: number, dimensions: Bounds): Promise<readonly RenderCommand[]> => {
  const loading = pendingLoads.get(uid)
  if (loading) {
    await loading
  }
  const instance = get(uid)
  if (!instance) {
    return []
  }
  const resizedState = Resize.resize(instance.newState, dimensions)
  set(uid, instance.oldState, resizedState)
  return handleResize(resizedState, dimensions)
}

const handleDirectMessagePort = (port: MessagePort, setAsRendererProcessFallback = true): Promise<void> =>
  HandleMessagePort.handleMessagePort(port, commandMap, setAsRendererProcessFallback)

const handleTestWorkerMessagePort = (port: MessagePort): Promise<void> => HandleMessagePort.handleMessagePort(port, commandMap, false)

export const commandMap = {
  'Id.configure': configureIds,
  'Main.closeActiveEditor': wrapSerialCommand(closeActiveEditor),
  'Main.closeAll': closeAllAndRenderTabs,
  'Main.closeAllEditors': closeAllAndRenderTabs,
  'Main.closeAllEditorsAndSave': closeAllAndSaveAndRender,
  'Main.closeFocusedTab': wrapSerialCommand(closeFocusedTab),
  'Main.closeOthers': closeOthersAndDispose,
  'Main.closeSaved': closeSavedAndDispose,
  'Main.closeTabsByUris': wrapSerialCommand(closeTabsByUris),
  'Main.closeTabsRight': closeTabsRightAndDispose,
  'Main.copyBreadcrumbsPath': wrapSerialCommand(copyBreadcrumbsPath),
  'Main.copyPath': wrapSerialCommand(copyPath),
  'Main.copyRelativePath': wrapSerialCommand(copyRelativePath),
  'Main.focus': wrapSerialCommand(focus),
  'Main.focusNext': wrapSerialCommand(focusNextTab),
  'Main.focusNextTab': wrapSerialCommand(focusNextTab),
  'Main.focusPrevious': wrapSerialCommand(focusPreviousTab),
  'Main.focusPreviousTab': wrapSerialCommand(focusPreviousTab),
  'Main.handleEditorTitleChange': wrapAsyncCommand(handleEditorTitleChangeWithContext),
  'Main.handleModifiedStatusChange': wrapAsyncCommand(handleModifiedStatusChangeWithContext),
  'Main.handleTabContextMenu': wrapSerialCommand(handleTabContextMenu),
  'Main.handleUriChange': wrapAsyncCommand(handleUriChangeWithContext),
  'Main.hasActiveTextEditor': wrapGetter(hasActiveTextEditor),
  'Main.hasDirtyTabs': wrapGetter(hasDirtyTabs),
  'Main.openInput': wrapSerialAsyncCommand(openInputWithContext),
  'Main.openUri': wrapSerialAsyncCommand(openUriWithContext),
  'Main.openUris': wrapSerialAsyncCommand(openUrisWithContext),
  'Main.openUrisInThreeColumns': wrapSerialAsyncCommand(openUrisInThreeColumnsWithContext),
  'Main.pinTab': wrapSerialCommand((state: MainAreaState, groupId: number, tabId: number) => setTabPinned(state, groupId, tabId, true)),
  'Main.restoreClosedTab': wrapSerialCommand(restoreClosedTab),
  'Main.save': wrapSerialCommand(Save.save),
  'Main.saveAll': wrapAsyncCommand(Save.saveAll),
  'Main.saveState': wrapGetter(saveState),
  'Main.setTabIcon': wrapSerialCommand(setTabIcon),
  'Main.splitRight': splitRightAndCopyTab,
  'Main.unpinTab': wrapSerialCommand((state: MainAreaState, groupId: number, tabId: number) => setTabPinned(state, groupId, tabId, false)),
  'MainArea.closeActiveEditor': wrapSerialCommand(closeActiveEditor),
  'MainArea.closeAll': closeAllAndRenderTabs,
  'MainArea.closeAllEditors': closeAllAndRenderTabs,
  'MainArea.closeAllEditorsAndSave': closeAllAndSaveAndRender,
  'MainArea.closeEditorGroup': closeEditorGroupAndDispose,
  'MainArea.closeFocusedTab': wrapSerialCommand(closeFocusedTab),
  'MainArea.closeOthers': closeOthersAndDispose,
  'MainArea.closeSaved': closeSavedAndDispose,
  'MainArea.closeTabsByUris': wrapSerialCommand(closeTabsByUris),
  'MainArea.closeTabsRight': closeTabsRightAndDispose,
  'MainArea.copyBreadcrumbsPath': wrapSerialCommand(copyBreadcrumbsPath),
  'MainArea.copyIntoNewWindow': wrapSerialCommand(copyIntoNewWindow),
  'MainArea.copyPath': wrapSerialCommand(copyPath),
  'MainArea.copyRelativePath': wrapSerialCommand(copyRelativePath),
  'MainArea.create': MainArea.create,
  'MainArea.diff2': diff2,
  'MainArea.dispose': dispose,
  'MainArea.flipEditorLayout': wrapSerialCommand(flipLayout),
  'MainArea.focus': wrapSerialCommand(focus),
  'MainArea.focusNext': wrapSerialCommand(focusNextTab),
  'MainArea.focusNextTab': wrapSerialCommand(focusNextTab),
  'MainArea.focusPrevious': wrapSerialCommand(focusPreviousTab),
  'MainArea.focusPreviousTab': wrapSerialCommand(focusPreviousTab),
  'MainArea.getActiveEditorUid': wrapGetter(getActiveEditorUid),
  // Lifecycle hooks require an explicit renderer adapter, not command discovery.
  'MainArea.getCommandIds': () => getCommandIds().filter((id) => id !== 'loadContentLater'),
  'MainArea.getComponentDom': getComponentDom,
  'MainArea.getComponentState': getComponentState,
  'MainArea.getMenuEntries': wrapGetter(getMenuEntries),
  'MainArea.getMenuIds': getMenuIds,
  'MainArea.handleClick': wrapSerialAsyncCommand(HandleClick.handleClickWithContext),
  'MainArea.handleClickAction': wrapSerialAsyncCommand(handleClickActionWithContext),
  'MainArea.handleClickCloseTab': wrapSerialCommand(handleClickCloseTab),
  'MainArea.handleClickTab': wrapSerialCommand(handleClickTab),
  'MainArea.handleClickTogglePreview': wrapSerialCommand(handleClickTogglePreview),
  'MainArea.handleClickUnpinTab': wrapSerialCommand(handleClickUnpinTab),
  'MainArea.handleCloseButtonMouseDown': (state: MainAreaState) => state,
  'MainArea.handleContextMenu': wrapSerialCommand(handleContextMenu),
  'MainArea.handleDoubleClick': wrapSerialCommand(handleDoubleClick),
  'MainArea.handleDragEnd': wrapSerialCommand(resetPointerDown),
  'MainArea.handleDragLeave': wrapSerialCommand(handleDragLeave),
  'MainArea.handleDragOver': wrapSerialCommand(handleDragOver),
  'MainArea.handleDragStart': wrapSerialCommand(handleDragStart),
  'MainArea.handleDrop': wrapSerialAsyncCommand(handleDrop),
  'MainArea.handleEditorTitleChange': wrapAsyncCommand(handleEditorTitleChangeWithContext),
  'MainArea.handleGroupMouseDown': wrapSerialAsyncCommand(HandleClick.handleGroupMouseDown),
  'MainArea.handleHeaderDoubleClick': wrapSerialCommand(handleHeaderDoubleClick),
  'MainArea.handleIconThemeChange': wrapSerialCommand(handleIconThemeChange),
  'MainArea.handleMessagePort': handleDirectMessagePort,
  'MainArea.handleModifiedStatusChange': wrapAsyncCommand(handleModifiedStatusChangeWithContext),
  'MainArea.handlePanelDrop': wrapSerialAsyncCommand(handlePanelDrop),
  'MainArea.handleResize': resize,
  'MainArea.handleSashCornerPointerDown': wrapSerialCommand(handleSashCornerPointerDown),
  'MainArea.handleSashCornerPointerMove': wrapSerialCommand(withEditorGroupResize(handleSashCornerPointerMove)),
  'MainArea.handleSashCornerPointerUp': wrapSerialCommand(handleSashCornerPointerUp),
  'MainArea.handleSashPointerDown': wrapSerialCommand(handleSashPointerDown),
  'MainArea.handleSashPointerMove': wrapSerialCommand(withEditorGroupResize(handleSashPointerMove)),
  'MainArea.handleSashPointerUp': wrapSerialCommand(handleSashPointerUp),
  'MainArea.handleTabContextMenu': wrapSerialCommand(handleTabContextMenu),
  'MainArea.handleTabDragOver': wrapSerialCommand(handleTabDragOver),
  'MainArea.handleTabKeyDown': wrapSerialCommand(handleTabKeyDown),
  'MainArea.handleTabMouseUp': wrapSerialCommand(resetPointerDown),
  'MainArea.handleTabsDragOver': wrapSerialCommand(handleTabsDragOver),
  'MainArea.handleTabsWheel': wrapSerialCommand(handleTabsWheel),
  'MainArea.handleTerminalExit': wrapSerialCommand(handleTerminalExit),
  'MainArea.handleTestWorkerMessagePort': handleTestWorkerMessagePort,
  'MainArea.handleUriChange': wrapAsyncCommand(handleUriChangeWithContext),
  'MainArea.handleWorkspaceChange': wrapSerialCommand(handleWorkspaceChange),
  'MainArea.handleWorkspaceRefresh': wrapAsyncCommand(handleWorkspaceRefreshWithContext),
  'MainArea.hasActiveTextEditor': wrapGetter(hasActiveTextEditor),
  'MainArea.hasDirtyTabs': wrapGetter(hasDirtyTabs),
  'MainArea.hasOpenTextEditor': wrapGetter(hasOpenTextEditor),
  'MainArea.initialize': initialize,
  'MainArea.loadContent': loadContentTracked,
  'MainArea.loadContentLater': wrapAsyncCommand(loadContentLater),
  'MainArea.loadContentShell': (uid: number, savedState: unknown): void => {
    const instance = get(uid)
    set(uid, instance.oldState, loadContentShell(instance.newState, savedState))
  },
  'MainArea.moveEditorAbove': moveEditor('up'),
  'MainArea.moveEditorBelow': moveEditor('down'),
  'MainArea.moveEditorLeft': moveEditor('left'),
  'MainArea.moveEditorRight': moveEditor('right'),
  'MainArea.moveIntoNewWindow': wrapSerialCommand(moveIntoNewWindow),
  'MainArea.newFile': wrapSerialCommand(newFile),
  'MainArea.newGroupRight': newGroupRightAndResize,
  'MainArea.newWindow': wrapSerialCommand(newWindow),
  'MainArea.openInput': wrapSerialAsyncCommand(openInputWithContext),
  'MainArea.openUri': wrapSerialAsyncCommand(openUriWithContext),
  'MainArea.openUris': wrapSerialAsyncCommand(openUrisWithContext),
  'MainArea.openUrisInThreeColumns': wrapSerialAsyncCommand(openUrisInThreeColumnsWithContext),
  'MainArea.pinTab': wrapSerialCommand((state: MainAreaState, groupId: number, tabId: number) => setTabPinned(state, groupId, tabId, true)),
  'MainArea.refresh': wrapSerialCommand(refresh),
  'MainArea.render2': render2,
  'MainArea.renderEventListeners': renderEventListeners,
  'MainArea.reopenEditorWith': wrapSerialAsyncCommand(reopenEditorWith),
  'MainArea.resize': resize,
  'MainArea.restoreClosedTab': wrapSerialCommand(restoreClosedTab),
  'MainArea.save': wrapSerialCommand(Save.save),
  'MainArea.saveAll': wrapAsyncCommand(Save.saveAll),
  'MainArea.saveState': wrapGetter(saveState),
  'MainArea.saveWithoutFormatting': wrapSerialCommand(Save.saveWithoutFormatting),
  'MainArea.selectTab': wrapSerialCommand(selectTab),
  'MainArea.setComponentState': setComponentState,
  'MainArea.setEditorLayoutGrid': wrapSerialCommand(setEditorLayoutGrid),
  'MainArea.setEditorLayoutSingle': wrapSerialCommand(setEditorLayoutSingle),
  'MainArea.setEditorLayoutThreeColumns': wrapSerialCommand(setEditorLayoutThreeColumns),
  'MainArea.setEditorLayoutThreeRows': wrapSerialCommand(setEditorLayoutThreeRows),
  'MainArea.setEditorLayoutTwoColumns': wrapSerialCommand(setEditorLayoutTwoColumns),
  'MainArea.setEditorLayoutTwoColumnsBottom': wrapSerialCommand(setEditorLayoutTwoColumnsBottom),
  'MainArea.setEditorLayoutTwoRows': wrapSerialCommand(setEditorLayoutTwoRows),
  'MainArea.setEditorLayoutTwoRowsRight': wrapSerialCommand(setEditorLayoutTwoRowsRight),
  'MainArea.setTabIcon': wrapSerialCommand(setTabIcon),
  'MainArea.splitDown': splitDownAndResize,
  'MainArea.splitEditorDown': splitEditor('down'),
  'MainArea.splitEditorLeft': splitEditor('left'),
  'MainArea.splitEditorRight': splitEditor('right'),
  'MainArea.splitEditorUp': splitEditor('up'),
  'MainArea.splitLeft': splitLeftAndResize,
  'MainArea.splitRight': splitRightAndCopyTab,
  'MainArea.splitUp': splitUpAndResize,
  'MainArea.terminate': terminate,
  'MainArea.unpinTab': wrapSerialCommand((state: MainAreaState, groupId: number, tabId: number) => setTabPinned(state, groupId, tabId, false)),
}
