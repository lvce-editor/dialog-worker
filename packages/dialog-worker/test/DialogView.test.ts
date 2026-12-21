import { beforeEach, expect, jest, test } from '@jest/globals'
import { createMockRpc } from '@lvce-editor/rpc'
import { RendererProcess } from '@lvce-editor/rpc-registry'
import type { DialogState } from '../src/parts/DialogState/DialogState.ts'
import * as ApplyRender from '../src/parts/ApplyRender/ApplyRender.ts'
import * as Create from '../src/parts/Create/Create.ts'
import * as DialogStates from '../src/parts/DialogStates/DialogStates.ts'
import * as Diff2 from '../src/parts/Diff2/Diff2.ts'
import * as Dispose from '../src/parts/Dispose/Dispose.ts'
import * as GetDialogIconVirtualDom from '../src/parts/GetDialogIconVirtualDom/GetDialogIconVirtualDom.ts'
import * as GetDialogVirtualDom from '../src/parts/GetDialogVirtualDom/GetDialogVirtualDom.ts'
import * as GetFocusSelector from '../src/parts/GetFocusSelector/GetFocusSelector.ts'
import * as LoadContent2 from '../src/parts/LoadContent2/LoadContent2.ts'
import * as Render2 from '../src/parts/Render2/Render2.ts'

beforeEach(() => {
  DialogStates.clear()
})

test('creates, loads, diffs, and renders a warning dialog', async () => {
  const uid = 42
  Create.create(uid)
  const loadContent = DialogStates.wrapAsyncCommand(LoadContent2.loadContent2)
  await loadContent(uid, {
    message: "Your browser doesn't support opening local folders.",
    title: 'Opening Local Folders is Unsupported',
    type: 'warning',
  })

  expect(DialogStates.get(uid).newState).toStrictEqual({
    actionCommand: undefined,
    actionLabel: undefined,
    closeMessage: 'Cancel',
    confirmMessage: 'Ok',
    errorCode: undefined,
    focusId: 1,
    kind: 'message',
    message: "Your browser doesn't support opening local folders.",
    password: '',
    requestId: '',
    title: 'Opening Local Folders is Unsupported',
    type: 'warning',
    uid,
    username: '',
  })

  const diffResult = Diff2.diff2(uid)
  expect(diffResult).toStrictEqual([3, 2, 4])

  const commands = Render2.render2(uid, diffResult)
  expect(commands).toStrictEqual([
    [
      'Viewlet.setDom2',
      [
        {
          childCount: 1,
          className: 'Viewlet DialogOverlay',
          onContextMenu: 4,
          type: 4,
        },
        {
          ariaLabelledBy: 'DialogIcon DialogHeading',
          ariaModal: 'true',
          childCount: 3,
          className: 'DialogContent',
          onFocusIn: 3,
          role: 'dialog',
          tabIndex: -1,
          type: 4,
        },
        {
          childCount: 1,
          className: 'DialogToolBarRow',
          type: 4,
        },
        {
          ariaLabel: 'Cancel',
          childCount: 1,
          className: 'DialogClose',
          onClick: 1,
          type: 1,
        },
        {
          childCount: 0,
          className: 'MaskIcon MaskIconClose',
          type: 4,
        },
        {
          childCount: 2,
          className: 'DialogMessageRow',
          type: 4,
        },
        {
          ariaLabel: 'Warning',
          childCount: 0,
          className: 'DialogIcon DialogWarningIcon MaskIcon MaskIconWarning',
          id: 'DialogIcon',
          type: 4,
        },
        {
          childCount: 2,
          className: 'DialogContentRight',
          type: 4,
        },
        {
          childCount: 1,
          className: 'DialogHeading',
          id: 'DialogHeading',
          type: 4,
        },
        {
          childCount: 0,
          text: 'Opening Local Folders is Unsupported',
          type: 12,
        },
        {
          childCount: 1,
          className: 'DialogMessage',
          type: 4,
        },
        {
          childCount: 0,
          text: "Your browser doesn't support opening local folders.",
          type: 12,
        },
        {
          childCount: 1,
          className: 'DialogButtonsRow',
          type: 4,
        },
        {
          childCount: 1,
          className: 'Button ButtonPrimary',
          name: 'Confirm',
          onClick: 2,
          type: 1,
        },
        {
          childCount: 0,
          text: 'Ok',
          type: 12,
        },
      ],
    ],
    ['Viewlet.focusSelector', '[name="Confirm"]'],
    ['Viewlet.setFocusContext', 7],
  ])
  expect(Diff2.diff2(uid)).toStrictEqual([])
})

test('supports custom labels and defaults to an info dialog', async () => {
  const uid = 43
  Create.create(uid)
  const loadContent = DialogStates.wrapAsyncCommand(LoadContent2.loadContent2)
  await loadContent(uid, {
    closeMessage: 'Dismiss',
    confirmMessage: 'Continue',
    message: 'Trust this extension?',
    title: 'Extension Trust',
  })
  expect(DialogStates.get(uid).newState).toMatchObject({
    closeMessage: 'Dismiss',
    confirmMessage: 'Continue',
    type: 'info',
  })
})

test('renders all icon types', () => {
  expect(GetDialogIconVirtualDom.getDialogIconVirtualDom('error')).toMatchObject({
    ariaLabel: 'Error',
    className: 'DialogIcon DialogErrorIcon MaskIcon MaskIconError',
  })
  expect(GetDialogIconVirtualDom.getDialogIconVirtualDom('info')).toMatchObject({
    ariaLabel: 'Info',
    className: 'DialogIcon DialogInfoIcon MaskIcon MaskIconInfo',
  })
  expect(GetDialogIconVirtualDom.getDialogIconVirtualDom('warning')).toMatchObject({
    ariaLabel: 'Warning',
    className: 'DialogIcon DialogWarningIcon MaskIcon MaskIconWarning',
  })
})

test('returns an empty focus selector for an unknown focus id', () => {
  expect(GetFocusSelector.getFocusSelector(0)).toBe('')
})

test('returns the username focus selector', () => {
  expect(GetFocusSelector.getFocusSelector(2)).toBe('Username')
})

test('rejects an unknown render type', () => {
  const state: DialogState = {
    closeMessage: 'Cancel',
    confirmMessage: 'Ok',
    focusId: 1,
    kind: 'message',
    message: 'Message',
    password: '',
    requestId: '',
    title: 'Title',
    type: 'info',
    uid: 1,
    username: '',
  }
  expect(() => ApplyRender.applyRender(state, state, [999])).toThrow(new Error('unknown renderer'))
})

test('disposes dialog state', () => {
  Create.create(44)
  Dispose.dispose(44)
  expect(DialogStates.get(44)).toBeUndefined()
})

test('queues renderer commands directly and retains focus context commands', async () => {
  const uid = 46
  Create.create(uid)
  const loadContent = DialogStates.wrapAsyncCommand(LoadContent2.loadContent2)
  await loadContent(uid, {
    message: 'Direct rendering',
    title: 'Direct rendering',
    type: 'info',
  })
  const queueCommands = jest.fn((_uid: number, _commands: readonly unknown[]) => 17)
  RendererProcess.set(createMockRpc({ commandMap: { 'Viewlet.queueCommands': queueCommands } }))

  const result = await Render2.render2(uid, Diff2.diff2(uid))

  expect(queueCommands).toHaveBeenCalledWith(uid, [
    expect.arrayContaining(['Viewlet.setDom2', uid]),
    ['Viewlet.focusSelector', uid, '[name="Confirm"]'],
    ['Viewlet.setUid', uid, uid],
  ])
  expect(result).toStrictEqual([
    ['Viewlet.setFocusContext', 7],
    ['Viewlet.commitPending', uid, 17],
  ])
})

test('renders a basic auth dialog with username and password fields', async () => {
  const uid = 45
  Create.create(uid)
  const loadContent = DialogStates.wrapAsyncCommand(LoadContent2.loadContent2)
  await loadContent(uid, {
    closeMessage: 'Cancel',
    confirmMessage: 'Sign In',
    kind: 'basic-auth',
    message: 'example.com is requesting your username and password. Realm: Private Area',
    requestId: '12:1',
    title: 'Authentication Required',
  })
  const state = DialogStates.get(uid).newState

  expect(state).toMatchObject({
    focusId: 2,
    kind: 'basic-auth',
    requestId: '12:1',
  })
  const dom = GetDialogVirtualDom.getDialogVirtualDom(state)
  expect(dom).toContainEqual(
    expect.objectContaining({
      inputType: 'text',
      name: 'Username',
      onInput: 5,
    }),
  )
  expect(dom).toContainEqual(
    expect.objectContaining({
      inputType: 'password',
      name: 'Password',
      onInput: 5,
    }),
  )
  expect(dom).toContainEqual(
    expect.objectContaining({
      inputType: 'submit',
      name: 'Confirm',
    }),
  )
})

test('partitions the heading, error code and hint and renders an optional action', async () => {
  Create.create(47)
  const loadContent = DialogStates.wrapAsyncCommand(LoadContent2.loadContent2)
  await loadContent(47, {
    actionCommand: 'devcontainer.installDocker',
    actionLabel: 'Install Docker',
    errorCode: 'ENOENT',
    message: 'Install Docker or check its configured path.',
    title: 'Error: Docker executable not found',
    type: 'error',
  })
  const state = DialogStates.get(47).newState
  const dom = GetDialogVirtualDom.getDialogVirtualDom(state)
  expect(dom).toContainEqual(expect.objectContaining({ childCount: 3, className: 'DialogContentRight' }))
  expect(dom).toContainEqual(expect.objectContaining({ childCount: 2, className: 'DialogErrorCode' }))
  expect(dom).toContainEqual(expect.objectContaining({ text: 'ENOENT' }))
  expect(dom).toContainEqual(expect.objectContaining({ name: 'Action', onClick: 2 }))
  expect(dom).toContainEqual(expect.objectContaining({ childCount: 2, className: 'DialogButtonsRow' }))
  expect(dom.findIndex((node) => node.text === state.title)).toBeLessThan(dom.findIndex((node) => node.text === 'ENOENT'))
  expect(dom.findIndex((node) => node.text === 'ENOENT')).toBeLessThan(dom.findIndex((node) => node.text === state.message))
  for (const options of [{ actionLabel: '' }, { actionCommand: '' }]) {
    expect(GetDialogVirtualDom.getDialogVirtualDom({ ...state, ...options }).some((node) => node.name === 'Action')).toBe(false)
  }
})
