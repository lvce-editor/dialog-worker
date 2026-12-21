import { expect, test } from '@jest/globals'
import { RpcId } from '@lvce-editor/constants'
import { MainProcess, registerMockRpc, RendererWorker } from '@lvce-editor/rpc-registry'
import * as ConfirmPrompt from '../src/parts/ConfirmPrompt/ConfirmPrompt.ts'
import * as PlatformType from '../src/parts/PlatformType/PlatformType.ts'

const registerWebPrompt = (result: boolean, calls: string[]): void => {
  registerMockRpc(RpcId.RendererProcess, {
    'ConfirmPrompt.prompt'(message: string): boolean {
      calls.push(message)
      return result
    },
  })
}

const registerElectronPrompt = (result: number, calls: unknown[]): void => {
  RendererWorker.registerMockRpc({
    'GetWindowId.getWindowId'(): number {
      return 12
    },
  })
  MainProcess.registerMockRpc({
    'ElectronDialog.showMessageBox'(options: unknown): number {
      calls.push(options)
      return result
    },
  })
}

test('prompt - defaults to web behavior', async () => {
  const calls: string[] = []
  registerWebPrompt(true, calls)
  await expect(ConfirmPrompt.prompt('Continue?')).resolves.toBe(true)
  expect(calls).toStrictEqual(['Continue?'])
})

test('prompt - web', async () => {
  const calls: string[] = []
  registerWebPrompt(false, calls)
  await expect(ConfirmPrompt.prompt('Continue?', { platform: PlatformType.Web })).resolves.toBe(false)
  expect(calls).toStrictEqual(['Continue?'])
})

test('prompt - electron', async () => {
  const calls: unknown[] = []
  registerElectronPrompt(1, calls)
  await expect(
    ConfirmPrompt.prompt('Continue?', {
      cancelMessage: 'No',
      confirmMessage: 'Yes',
      platform: PlatformType.Electron,
      title: 'Question',
    }),
  ).resolves.toBe(true)
  expect(calls).toStrictEqual([
    {
      buttons: ['No', 'Yes'],
      defaultId: 1,
      message: 'Continue?',
      productName: 'Lvce Editor - OSS',
      title: 'Question',
      type: 'question',
      windowId: 12,
    },
  ])
})

test('prompt2 - defaults to web behavior', async () => {
  const calls: string[] = []
  registerWebPrompt(false, calls)
  await expect(
    ConfirmPrompt.prompt2({
      confirmMessage: 'Yes',
      text: 'Continue?',
      title: 'Question',
    }),
  ).resolves.toBe(false)
  expect(calls).toStrictEqual(['Continue?'])
})

test('prompt2 - electron', async () => {
  const calls: unknown[] = []
  registerElectronPrompt(1, calls)
  await expect(
    ConfirmPrompt.prompt2({
      cancelMessage: 'No',
      confirmMessage: 'Yes',
      platform: PlatformType.Electron,
      text: 'Continue?',
      title: 'Question',
    }),
  ).resolves.toBe(true)
  expect(calls).toStrictEqual([
    {
      buttons: ['No', 'Yes'],
      defaultId: 1,
      message: 'Continue?',
      productName: 'Lvce Editor - OSS',
      title: 'Question',
      type: 'question',
      windowId: 12,
    },
  ])
})

test('prompt3 - electron', async () => {
  const calls: unknown[] = []
  registerElectronPrompt(2, calls)
  await expect(
    ConfirmPrompt.prompt3('Save?', {
      cancelMessage: 'Cancel',
      confirmMessage: 'Save',
      discardMessage: "Don't Save",
      discardPrompt: 'Discard?',
      platform: PlatformType.Electron,
      title: 'Question',
    }),
  ).resolves.toBe('discard')
  expect(calls).toStrictEqual([
    {
      buttons: ['Save', 'Cancel', "Don't Save"],
      defaultId: 0,
      message: 'Save?',
      productName: 'Lvce Editor - OSS',
      title: 'Question',
      type: 'question',
      windowId: 12,
    },
  ])
})

test('prompt3 - web', async () => {
  const calls: string[] = []
  registerWebPrompt(false, calls)
  await expect(
    ConfirmPrompt.prompt3('Save?', {
      discardPrompt: 'Discard?',
      platform: PlatformType.Web,
    }),
  ).resolves.toBe('cancel')
  expect(calls).toStrictEqual(['Save?', 'Discard?'])
})

test('prompt3 - web defaults', async () => {
  const calls: string[] = []
  registerWebPrompt(true, calls)
  await expect(ConfirmPrompt.prompt3('Save?')).resolves.toBe('save')
  expect(calls).toStrictEqual(['Save?'])
})

test('showErrorMessage - defaults to web behavior', async () => {
  const calls: string[] = []
  registerWebPrompt(true, calls)
  await expect(ConfirmPrompt.showErrorMessage({ message: 'Oops' })).resolves.toBe(true)
  expect(calls).toStrictEqual(['Oops'])
})

test('showErrorMessage - web', async () => {
  const calls: string[] = []
  registerWebPrompt(false, calls)
  await expect(ConfirmPrompt.showErrorMessage({ message: 'Oops', platform: PlatformType.Web })).resolves.toBe(false)
  expect(calls).toStrictEqual(['Oops'])
})

test('showErrorMessage - electron', async () => {
  const calls: unknown[] = []
  registerElectronPrompt(0, calls)
  await expect(
    ConfirmPrompt.showErrorMessage({
      confirmMessage: 'Close',
      message: 'Oops',
      platform: PlatformType.Electron,
      title: 'Error',
    }),
  ).resolves.toBe(true)
  expect(calls).toStrictEqual([
    {
      buttons: ['Close'],
      defaultId: 0,
      message: 'Oops',
      productName: 'Lvce Editor - OSS',
      title: 'Error',
      type: 'error',
      windowId: 12,
    },
  ])
})
