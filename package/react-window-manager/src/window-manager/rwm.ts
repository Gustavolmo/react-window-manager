import { dockApi } from './internal/features/docking/docking-api.js'
import { focusApi } from './internal/features/focus/focus-api.js'
import { wsApi } from './internal/features/workspace/workspace-api.js'
import { useWorkspaceState } from './internal/features/workspace/workspace-state.js'
import { windowRegistry } from './registration/window-registry.js'

const { updateWsSize, ...publicWsApi } = wsApi

const rwm = {
  dockApi: dockApi,
  focusApi: focusApi,
  workspaceApi: publicWsApi,

  /**
   * @about
   * Zustand hook, can be used to access the current state of the workspace by either
   * calling `const { <someState> } = workspaceState()` inside a component or by calling
   * `workspaceState.getState()` anywhere.
   *
   * @note
   * The hook also exposes the `setState()` method, however, this is highly discouraged. Prefer calling
   * the exposed apis in rwm for state mutation.
   */
  workspaceState: useWorkspaceState,

  /**
   * @about
   * use the syntax `const { <someState> } = windowRegistry[<winId>]()` inside a component to access
   * the zustand hook or `windowRegistry[<winId>].getState()` to get the current state of a window anywhere
   *
   * @note
   * Each hook also exposes the `setState()` method, however, this is highly discouraged. Prefer calling
   * the exposed apis in rwm for state mutation.
   */
  windowRegistry: windowRegistry,
}

export default rwm
