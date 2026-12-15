import type { EditorGroup } from '../EditorGroup/EditorGroup.ts'
import type { FileIconCache } from '../FileIconCache/FileIconCache.ts'
import type { MainAreaLayout } from '../MainAreaLayout/MainAreaLayout.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { Tab } from '../Tab/Tab.ts'

export type { EditorGroup } from '../EditorGroup/EditorGroup.ts'

export type { MainAreaLayout } from '../MainAreaLayout/MainAreaLayout.ts'
export type { SplitDirection } from '../SplitDirection/SplitDirection.ts'
export type { Tab } from '../Tab/Tab.ts'

interface SashDragState {
  readonly afterGroupId: number
  readonly afterSize: number
  readonly beforeGroupId: number
  readonly beforeSize: number
  readonly sashId: string
  readonly startClientX: number
  readonly startClientY: number
}

interface SashCornerDragState {
  readonly groupSizes: readonly {
    readonly id: number
    readonly size: number
  }[]
  readonly startClientX: number
  readonly startClientY: number
  readonly xAfterGroupIds: readonly number[]
  readonly xBeforeGroupIds: readonly number[]
  readonly yAfterGroupIds: readonly number[]
  readonly yBeforeGroupIds: readonly number[]
}

export interface ClosedTabEntry {
  readonly group: EditorGroup
  readonly groupIndex: number
  readonly tab: Tab
  readonly tabIndex: number
}

export interface DragOverlay {
  readonly height: number
  readonly splitDirection?: number
  readonly targetGroupId?: number
  readonly width: number
  readonly x: number
  readonly y: number
}

export interface TabDropIndicator {
  readonly groupId: number
  readonly index: number
}

export interface MainAreaState {
  readonly activeTabVisibilityVersion?: number
  readonly applicationId?: string
  readonly assetDir: string
  readonly disposed?: boolean
  readonly dragOverlay?: DragOverlay
  readonly fileIconCache: FileIconCache
  readonly height: number
  readonly homeDirUri?: string
  readonly iconThemeVersion?: number
  readonly iframes: readonly unknown[]
  readonly initial: boolean
  readonly layout: MainAreaLayout
  readonly maxOpenEditorGroups: number
  readonly maxOpenEditors: number
  readonly minGroupHeightPx: number
  readonly minGroupWidthPx: number
  readonly openRequestId?: number
  // Render commands of child editors, applied with the next main area render.
  pendingEditorRenderCommands?: readonly RenderCommand[]
  readonly pendingRestoreTabIds?: readonly number[]
  pendingViewletUpdate?: {
    readonly disposal?: number
    readonly focus?: number
  }
  readonly platform: number
  readonly pointerDownGroupIndex: number
  readonly pointerDownTabIndex: number
  readonly sashCornerDrag?: SashCornerDragState
  readonly sashDrag?: SashDragState
  readonly splitButtonEnabled: boolean
  readonly tabDropIndicator?: TabDropIndicator
  readonly tabHeight: number
  readonly uid: number
  readonly width: number
  readonly workspaceuri: string
  readonly x: number
  readonly y: number
}
