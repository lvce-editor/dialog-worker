import type { DialogState } from '../DialogState/DialogState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as WhenExpression from '../WhenExpression/WhenExpression.ts'

export const renderFocusContext = (oldState: DialogState, newState: DialogState): RenderCommand => {
  return ['Viewlet.setFocusContext', WhenExpression.FocusDialog]
}
