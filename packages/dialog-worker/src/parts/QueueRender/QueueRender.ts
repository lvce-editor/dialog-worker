import { RendererProcess } from '@lvce-editor/rpc-registry'
import type { DialogState } from '../DialogState/DialogState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as States from '../DialogStates/DialogStates.ts'

export const queueRender = (
  uid: number,
  commands: readonly RenderCommand[],
  oldState: DialogState,
  renderedState: DialogState,
): readonly RenderCommand[] | Promise<readonly RenderCommand[]> => {
  States.set(uid, renderedState, renderedState)
  if (!RendererProcess.isConnected() || commands.length === 0) {
    return commands
  }
  return queueDirect(uid, commands, oldState, renderedState)
}

const isWorkerCommand = (command: RenderCommand): boolean =>
  ['Viewlet.setFocusContext', 'Viewlet.setAdditionalFocus', 'Viewlet.unsetAdditionalFocus'].includes(command[0])

const queueDirect = async (
  uid: number,
  commands: readonly RenderCommand[],
  oldState: DialogState,
  renderedState: DialogState,
): Promise<readonly RenderCommand[]> => {
  const workerCommands = commands.filter(isWorkerCommand)
  const processCommands = commands.filter((command) => !isWorkerCommand(command))
  try {
    const transactionId = await RendererProcess.invoke('Viewlet.queueCommands', uid, [...processCommands, ['Viewlet.setUid', uid, uid]])
    return [...workerCommands, ['Viewlet.commitPending', uid, transactionId]]
  } catch (error) {
    const current = States.get(uid)
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- the dialog can be disposed while the renderer call is pending, so get() may return undefined at runtime
    if (current?.oldState === renderedState) {
      States.set(uid, oldState, current.newState, current.scheduledState)
    }
    throw error
  }
}
