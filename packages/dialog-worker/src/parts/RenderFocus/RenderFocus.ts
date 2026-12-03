import type { DialogState } from '../DialogState/DialogState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as GetFocusSelector from '../GetFocusSelector/GetFocusSelector.ts'

export const renderFocus = (oldState: DialogState, newState: DialogState): RenderCommand => {
  const name = GetFocusSelector.getFocusSelector(newState.focusId)
  return ['Viewlet.focusSelector', `[name="${name}"]`]
}
