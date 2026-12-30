import type { DragOverlay, MainAreaLayout } from '../MainAreaState/MainAreaState.ts'
import { getDragOverlayCss } from '../GetDragOverlayCss/GetDragOverlayCss.ts'
import { getEditorGroupCss } from '../GetEditorGroupCss/GetEditorGroupCss.ts'
import { getSashCorner } from '../GetSashCorner/GetSashCorner.ts'
import { getSashCss } from '../GetSashCss/GetSashCss.ts'

const getSashCornerCss = (left: number, top: number) => {
  return `.SashCorner {
  left: ${left}%;
  top: ${top}%;
}`
}

export const getCss = (layout?: MainAreaLayout, width: number = 0, dragOverlay?: DragOverlay, tabHeight: number = 35): string => {
  const rules: string[] = [
    `.EditorGroupHeader {
  --EditorGroupHeight: ${tabHeight}px;
}`,
    `.MaskIconPinned {
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M5 1h6v2l1.5 3v2H8.75v6.5L8 15.5l-.75-1V8H3.5V6L5 3z'/%3E%3C/svg%3E");
  mask-size: contain;
  mask-repeat: no-repeat;
  mask-position: center;
  width: 16px;
  height: 16px;
}`,
    `.EditorContent--loading {
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.EditorLoadingIcon {
  flex: none;
  width: 16px;
  height: 16px;
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='2 2 14 14'%3E%3Cpath d='M9 16c-3.86 0-7-3.14-7-7s3.14-7 7-7c3.859 0 7 3.141 7 7s-3.141 7-7 7zm0-12.6c-3.088 0-5.6 2.513-5.6 5.6s2.512 5.6 5.6 5.6 5.6-2.512 5.6-5.6-2.512-5.6-5.6-5.6zm3.86 7.1l-3.16-1.896v-3.804h-1.4v4.596l3.84 2.305.72-1.201z'/%3E%3C/svg%3E");
  mask-size: contain;
  mask-repeat: no-repeat;
  mask-position: center;
  background: currentColor;
  animation: EditorLoadingSpin 1s linear infinite;
}
@keyframes EditorLoadingSpin {
  to { transform: rotate(360deg); }
}`,
  ]
  if (layout) {
    rules.push(...getEditorGroupCss(layout), ...getDragOverlayCss(dragOverlay), ...getSashCss(layout, width))
    const sashCorner = getSashCorner(layout)
    if (sashCorner) {
      rules.push(getSashCornerCss(sashCorner.leftOffset, sashCorner.topOffset))
    }
  }
  const css = rules.join('\n')
  return css
}
