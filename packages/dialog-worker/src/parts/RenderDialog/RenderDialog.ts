import type { DialogState } from '../DialogState/DialogState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as GetDialogVirtualDom from '../GetDialogVirtualDom/GetDialogVirtualDom.ts'

export const renderDialog = (oldState: DialogState, newState: DialogState): RenderCommand => {
  return ['Viewlet.setDom2', GetDialogVirtualDom.getDialogVirtualDom(newState)]
}
