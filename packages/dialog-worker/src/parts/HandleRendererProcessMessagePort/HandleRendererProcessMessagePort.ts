import { PlainMessagePortRpc } from '@lvce-editor/rpc'
import { RendererWorker, RendererProcess } from '@lvce-editor/rpc-registry'
import * as DialogStates from '../DialogStates/DialogStates.ts'

export const handleRendererProcessMessagePort = async (port: MessagePort, setAsRendererProcess = true): Promise<void> => {
  const rpc = await PlainMessagePortRpc.create({
    commandMap: DialogStates.createDirectEventCommandMap((uid) => RendererWorker.invoke('Viewlet.requestRender', uid)),
    messagePort: port,
  })
  if (setAsRendererProcess) {
    RendererProcess.set(rpc)
  }
}
