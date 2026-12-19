// The actions root an editor renders into the editor group header,
// like the diff editor's toggles. It belongs to one editor instance.
export interface EditorActions {
  readonly editorUid: number
  readonly uid: number
}
