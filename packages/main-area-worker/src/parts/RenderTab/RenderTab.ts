import { type VirtualDomNode, AriaRoles, mergeClassNames, text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { Tab } from '../MainAreaState/MainAreaState.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { renderTabActions } from '../RenderTabActions/RenderTabActions.ts'

const ExtensionDetailScheme = 'extension-detail://'
const KeyBindingsUri = 'app://keybindings'
const ProcessExplorerScheme = 'process-explorer://'
const RunningExtensionsScheme = 'running-extensions://'
const SearchEditorScheme = 'search-editor://'
const SettingsScheme = 'settings://'
const WorkersScheme = 'workers:///'

const tabIconNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.TabIcon,
  role: AriaRoles.None,
  type: VirtualDomElements.Div,
}

const emptyTabIconNode: VirtualDomNode = {
  childCount: 0,
  className: ClassNames.TabIcon,
  role: AriaRoles.None,
  type: VirtualDomElements.Div,
}

const tabTitleNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.TabTitle,
  type: VirtualDomElements.Span,
}

const renderMaskIcon = (className: string): readonly VirtualDomNode[] => {
  return [
    tabIconNode,
    {
      childCount: 0,
      className,
      type: VirtualDomElements.Div,
    },
  ]
}

const renderImageIcon = (src: string): readonly VirtualDomNode[] => {
  return [
    {
      childCount: 0,
      className: ClassNames.TabIcon,
      role: AriaRoles.None,
      src,
      type: VirtualDomElements.Img,
    },
  ]
}

const renderTabIcon = (tab: Tab): readonly VirtualDomNode[] => {
  if (tab.customIcon) {
    return renderImageIcon(tab.customIcon)
  }
  if (tab.uri === KeyBindingsUri) {
    return renderMaskIcon(ClassNames.MaskIconRecordKey)
  }
  if (tab.uri?.startsWith(ProcessExplorerScheme)) {
    return renderMaskIcon(ClassNames.MaskIconDebugAlt2)
  }
  if (tab.uri?.startsWith(ExtensionDetailScheme) || tab.uri?.startsWith(RunningExtensionsScheme)) {
    return renderMaskIcon(ClassNames.MaskIconExtensions)
  }
  if (tab.uri?.startsWith(SearchEditorScheme)) {
    return renderMaskIcon(ClassNames.MaskIconSearch)
  }
  if (tab.uri?.startsWith(SettingsScheme)) {
    return renderMaskIcon(ClassNames.MaskIconSettingsGear)
  }
  if (tab.uri?.startsWith(WorkersScheme)) {
    return renderMaskIcon(ClassNames.MaskIconDebugAlt2)
  }
  if (!tab.icon) {
    return [emptyTabIconNode]
  }
  return renderImageIcon(tab.icon)
}

type DropIndicatorPosition = 'after' | 'before' | undefined

const getDropIndicatorStyle = (dropIndicatorPosition: DropIndicatorPosition): string | undefined => {
  if (dropIndicatorPosition === 'before') {
    return 'box-shadow:inset 2px 0 0 white;'
  }
  if (dropIndicatorPosition === 'after') {
    return 'box-shadow:inset -2px 0 0 white;'
  }
  return undefined
}

export const renderTab = (
  tab: Tab,
  isActive: boolean,
  tabIndex: number,
  groupIndex: number,
  dropIndicatorPosition?: DropIndicatorPosition,
): readonly VirtualDomNode[] => {
  const closeButtonNodes = renderTabActions(tab.isDirty, tabIndex, groupIndex, tab.isPinned === true)
  const tabIconNodes = renderTabIcon(tab)
  let className = ClassNames.MainTab
  if (isActive) {
    className = mergeClassNames(className, ClassNames.MainTabSelected)
  }
  if (tab.isDirty) {
    className = mergeClassNames(className, ClassNames.MainTabModified)
  }
  if (tab.isDeleted) {
    className = mergeClassNames(className, ClassNames.MainTabDeleted)
  }
  if (tab.isPreview) {
    className = mergeClassNames(className, ClassNames.MainTabPreview)
  }
  if (tab.isPinned === true) {
    className = mergeClassNames(className, ClassNames.MainTabPinned)
  }

  return [
    {
      'aria-selected': isActive,
      childCount: 3,
      className,
      'data-groupIndex': groupIndex,
      'data-index': tabIndex,
      draggable: true,
      onContextMenu: DomEventListenerFunctions.HandleTabContextMenu,
      onDblClick: DomEventListenerFunctions.HandleDoubleClick,
      onDragEnd: DomEventListenerFunctions.HandleDragEnd,
      onDragOver: DomEventListenerFunctions.HandleTabDragOver,
      onDragStart: DomEventListenerFunctions.HandleDragStart,
      onKeyDown: DomEventListenerFunctions.HandleTabKeyDown,
      onMouseDown: DomEventListenerFunctions.HandleClickTab,
      onMouseUp: DomEventListenerFunctions.HandleTabMouseUp,
      role: AriaRoles.Tab,
      ...(dropIndicatorPosition && { style: getDropIndicatorStyle(dropIndicatorPosition) }),
      tabIndex: isActive ? 0 : -1,
      title: tab.uriTitle || tab.uri || tab.title,
      type: VirtualDomElements.Div,
    },
    ...tabIconNodes,
    tabTitleNode,
    text(tab.isDeleted ? `${tab.title} (Deleted)` : tab.title),
    ...closeButtonNodes,
  ]
}
