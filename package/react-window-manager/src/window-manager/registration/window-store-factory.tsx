import { create } from 'zustand'
import {
  RwmButtonProps,
  RwmWindowProps,
  WindowRegistration,
  WindowStore,
} from '../model/window-types.js'
import WindowLayout from '../internal/features/window-layout.js'
import WindowButton from '../internal/features/window-button.js'
import { windowRegistry } from './window-registry.js'

const defaultMinWidth = 256
const defaultMinHeight = 64

/**
 * @return `id` auto generated id at the root of the window component.`id` can be used in `windowRegistry` to access the state store associated to this window instnace
 * @return
 * `store` zustand state store associated to this window instnace
 * @return
 * `window` JSX component representing an interactive window
 * @return
 * `button` JSX component that control this window */
export const createWindowStore = (): WindowRegistration => {
  const zIndexAtLaunch = Object.keys(windowRegistry).length + 1
  const windowInstanceId = `react-dynamic-window-instance${Object.keys(windowRegistry).length}`

  const storeInstance = create<WindowStore>((set) => ({
    setWinElement: (ref: HTMLDivElement | null) => set({ winElement: ref }),
    winElement: undefined,
    windowId: windowInstanceId,

    zIndex: zIndexAtLaunch,

    winCoord: { pointX: 40, pointY: 40 },
    winWidth: defaultMinWidth,
    winHeight: defaultMinHeight,

    winVisualState: 'demaximized',

    isActive: false,
    isWindowClosed: true,

    isDragging: false,
    resizeAction: false,

    WIN_MIN_WIDTH: defaultMinWidth,
    WIN_MIN_HEIGHT: defaultMinHeight,
  }))

  windowRegistry[windowInstanceId] = storeInstance

  return {
    id: storeInstance.getState().windowId,

    store: storeInstance,

    Window: (props: RwmWindowProps) => <WindowLayout {...props} winId={windowInstanceId} />,

    Button: (props: RwmButtonProps) => <WindowButton {...props} winId={windowInstanceId} />,
  }
}
