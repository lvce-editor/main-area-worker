import { type VirtualDomNode, AriaRoles, mergeClassNames, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { LayoutDirection as LayoutDirectionType } from '../LayoutDirection/LayoutDirection.ts'
import type { DragOverlay, MainAreaLayout, TabDropIndicator } from '../MainAreaState/MainAreaState.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as DomEventListenerFunctions from '../DomEventListenerFunctions/DomEventListenerFunctions.ts'
import { getDragOverlayVirtualDom } from '../GetDragOverlayVirtualDom/GetDragOverlayVirtualDom.ts'
import { getEditorGroupClassName } from '../GetEditorGroupClassName/GetEditorGroupClassName.ts'
import { getGroupSegments } from '../GetGroupSegments/GetGroupSegments.ts'
import { getSashCorner } from '../GetSashCorner/GetSashCorner.ts'
import * as LayoutDirection from '../LayoutDirection/LayoutDirection.ts'
import { renderEditorGroup } from '../RenderEditorGroup/RenderEditorGroup.ts'
import { renderSash } from '../RenderSash/RenderSash.ts'
import { renderSashCorner } from '../RenderSashCorner/RenderSashCorner.ts'
import { renderSingleEditorGroup } from '../RenderSingleEditorGroup/RenderSingleEditorGroup.ts'
import * as SashId from '../SashId/SashId.ts'

const getDirectionClassName = (direction: number, isSplit: boolean): string => {
  if (!isSplit) {
    return ''
  }
  return direction === LayoutDirection.Horizontal ? ClassNames.EditorGroupsVertical : ClassNames.EditorGroupsHorizontal
}

const getContainerClassName = (direction: LayoutDirectionType, childCount: number): string => {
  const directionClassName = getDirectionClassName(direction, childCount > 1)
  return directionClassName ? mergeClassNames(ClassNames.EDITOR_GROUPS_CONTAINER, directionClassName) : ClassNames.EDITOR_GROUPS_CONTAINER
}

const mainNode: VirtualDomNode = {
  childCount: 1,
  className: ClassNames.Main,
  onDragLeave: DomEventListenerFunctions.HandleDragLeave,
  onDragOver: DomEventListenerFunctions.HandleDragOver,
  onDrop: DomEventListenerFunctions.HandleDrop,
  type: VirtualDomElements.Div,
}

const addDragOverlay = (dom: readonly VirtualDomNode[], dragOverlay: DragOverlay | undefined): readonly VirtualDomNode[] => {
  if (!dragOverlay) {
    return dom
  }
  return [
    {
      ...dom[0],
      childCount: dom[0].childCount + 1,
    },
    dom[1],
    ...dom.slice(2),
    getDragOverlayVirtualDom(),
  ]
}

const renderSegmentChildren = (
  direction: LayoutDirectionType,
  groups: MainAreaLayout['groups'],
  splitButtonEnabled: boolean,
  tabDropIndicator?: TabDropIndicator,
): { childCount: number; children: VirtualDomNode[] } => {
  const segments = getGroupSegments(groups, direction)
  const children: VirtualDomNode[] = []
  let childCount = 0
  for (let i = 0; i < segments.length; i++) {
    const segment = segments[i]
    if (i > 0) {
      const previousSegment = segments[i - 1]
      const beforeGroupId = previousSegment.groups.at(-1)?.id || 0
      const afterGroupId = segment.groups[0].id
      const sashId = SashId.create(beforeGroupId, afterGroupId)
      children.push(...renderSash(direction, sashId))
      childCount++
    }
    if (segment.direction === undefined) {
      children.push(...renderEditorGroup(segment.groups[0], segment.startIndex, { closeButtonEnabled: true, splitButtonEnabled, tabDropIndicator }))
      childCount++
      continue
    }
    const nestedDirection = segment.direction
    const nestedChildCount = segment.groups.length + segment.groups.length - 1
    const nestedChildren: VirtualDomNode[] = []
    for (let j = 0; j < segment.groups.length; j++) {
      if (j > 0) {
        const beforeGroupId = segment.groups[j - 1].id
        const afterGroupId = segment.groups[j].id
        const sashId = SashId.create(beforeGroupId, afterGroupId)
        nestedChildren.push(...renderSash(nestedDirection, sashId))
      }
      const group = segment.groups[j]
      nestedChildren.push(...renderEditorGroup(group, segment.startIndex + j, { closeButtonEnabled: true, splitButtonEnabled, tabDropIndicator }))
    }
    children.push({
      childCount: nestedChildCount,
      className: mergeClassNames(
        getContainerClassName(nestedDirection, segment.groups.length),
        `${getEditorGroupClassName(segment.groups[0].id)}-Segment`,
      ),
      role: AriaRoles.None,
      type: VirtualDomElements.Div,
    })
    children.push(...nestedChildren)
    childCount++
  }
  return { childCount, children }
}

export const getMainAreaVirtualDom = (
  layout: MainAreaLayout,
  {
    dragOverlay,
    splitButtonEnabled = false,
    tabDropIndicator,
  }: { readonly splitButtonEnabled?: boolean; readonly dragOverlay?: DragOverlay; readonly tabDropIndicator?: TabDropIndicator } = {},
): readonly VirtualDomNode[] => {
  const { direction, groups } = layout
  if (groups.length === 1) {
    return addDragOverlay(renderSingleEditorGroup(layout, splitButtonEnabled, tabDropIndicator), dragOverlay)
  }

  const editorGroupsContainerClassName = getContainerClassName(direction, groups.length)
  if (groups.length === 0) {
    return addDragOverlay(
      [
        mainNode,
        {
          childCount: 0,
          className: editorGroupsContainerClassName,
          'data-groupId': '',
          onContextMenu: DomEventListenerFunctions.HandleContextMenu,
          role: AriaRoles.None,
          type: VirtualDomElements.Div,
        },
      ],
      dragOverlay,
    )
  }
  const { childCount, children } = renderSegmentChildren(direction, groups, splitButtonEnabled, tabDropIndicator)
  const sashCorner = getSashCorner(layout)
  const sashCornerChildren = sashCorner ? [renderSashCorner()] : []
  return addDragOverlay(
    [
      mainNode,
      {
        childCount: childCount + sashCornerChildren.length,
        className: editorGroupsContainerClassName,
        role: AriaRoles.None,
        type: VirtualDomElements.Div,
      },
      ...children,
      ...sashCornerChildren,
    ],
    dragOverlay,
  )
}
