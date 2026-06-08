import { ResizeDirection, WindowStore } from '../../model/window-types.js'
import { windowRegistry } from '../../registration/window-registry.js'
import { useWorkspaceState } from '../features/workspace/workspace-state.js'
import { dockCommandResolver, DockCommands } from './dock-resolver/dock-commands.js'
import { rafDragLoopResolver, RafDragCommands } from './drag-resolver/drag-loop.js'
import { dragCommandResolver, DragCommands } from './drag-resolver/drag-commands.js'
import { focusCommandResolver, FocusCommands } from './focus-resolver/focus-commands.js'
import {
  workspaceCommandResolver,
  WorkspaceCommands,
  WorkspaceCtx,
} from './workspace-resolver/workspace-commands.js'
import { resizeCommandResolver, ResizeCommands } from './resize-resolver/resize-commands.js'
import { RafResizeCommands, rafResizeLoopResolver } from './resize-resolver/resize-loop.js'
import { WorkspaceStore } from '../../model/workspace-types.js'
import { HistorySnapshot, saveSnapshot } from './history-resolver/app-history.js'
import { historyCommandResolver, HistoryCommands } from './history-resolver/history-commands.js'

/**
 * FIND ME:
 * 
 * 1. do we need a STACK subsystem? 
 * 
 * 2. Subsystem structure needs formalization
  => getDependencies
  => policy
  => stageChanges
  => commitChanges
 */

type rwmMessage =
  | { targetWinId: string; subsystem: 'DOCK'; cmd: DockCommands; ctx?: undefined }
  | { targetWinId: string; subsystem: 'DRAG'; cmd: DragCommands; ctx?: undefined }
  | { targetWinId: string; subsystem: 'FOCUS'; cmd: FocusCommands; ctx?: undefined }
  | { targetWinId: string; subsystem: 'RESIZE'; cmd: ResizeCommands; ctx: ResizeDirection }
  | { targetWinId?: string; subsystem: 'WORKSPACE'; cmd: WorkspaceCommands; ctx?: WorkspaceCtx }
  | { targetWinId?: string; subsystem: 'HISTORY'; cmd: HistoryCommands; ctx?: HistorySnapshot }

export const rwmRuntime = {
  dispatch: ({ subsystem, cmd, targetWinId, ctx }: rwmMessage): void => {
    switch (subsystem) {
      case 'WORKSPACE': {
        const stagedChanges = workspaceCommandResolver[cmd](targetWinId, ctx)
        commitBatch(stagedChanges)
        break
      }
      case 'DRAG': {
        if (useWorkspaceState.getState().isBelowBreakPoint) return
        const stagedChanges = dragCommandResolver[cmd](targetWinId)
        commitToWindow(stagedChanges)
        break
      }
      case 'DOCK': {
        const { wsRect } = useWorkspaceState.getState()
        const stagedChanges = dockCommandResolver[cmd](targetWinId, wsRect)
        commitToWindow(stagedChanges)
        break
      }
      case 'RESIZE': {
        const stagedChanges = resizeCommandResolver[cmd](targetWinId, ctx)
        commitToWindow(stagedChanges)
        break
      }
      case 'FOCUS': {
        const stagedChanges = focusCommandResolver[cmd](targetWinId)
        commitBatch(stagedChanges)
        break
      }
      case 'HISTORY': {
        const stagedChanges = historyCommandResolver[cmd]()
        commitBatch(stagedChanges)
        break
      }

      default:
        throw new Error(
          `Unregistered rwmRuntime subsystem called: ${{ subsystem, cmd, targetWinId, ctx }}`
        )
    }

    saveSnapshot(cmd)
  },
}

type rafMessage =
  | { targetWinId: string; subsystem: 'RAF_DRAG'; cmd: RafDragCommands }
  | { targetWinId: string; subsystem: 'RAF_RESIZE'; cmd: RafResizeCommands }

export const rafRuntime = {
  dispatch: ({ subsystem, cmd, targetWinId }: rafMessage): void => {
    switch (subsystem) {
      case 'RAF_DRAG': {
        if (useWorkspaceState.getState().isBelowBreakPoint) return
        rafDragLoopResolver[cmd](targetWinId, commitToWindow)
        break
      }
      case 'RAF_RESIZE': {
        rafResizeLoopResolver[cmd](targetWinId, commitToWindow)
        break
      }

      default:
        throw new Error(
          `Unregistered rafRuntime subsystem called: ${{ subsystem, cmd, targetWinId }}`
        )
    }
  },
}

export type BatchMutation = { ws: WorkspaceMutation; win: WindowMutation[] }
function commitBatch({ win, ws }: BatchMutation) {
  commitToWorkspace(ws)
  commitToWindow(win)
}

export type WindowMutation = { winId: string; patch: Partial<WindowStore> }
function commitToWindow(patchStack: WindowMutation[]) {
  patchStack.forEach(({ winId, patch }) => {
    windowRegistry[winId].setState(patch)
  })
}

export type WorkspaceMutation = Partial<WorkspaceStore>
function commitToWorkspace(patch: WorkspaceMutation) {
  if (patch) {
    useWorkspaceState.setState(patch)
  }
}
