import { windowRegistry } from '../../../registration/window-registry.js'
import { rafRuntime, rwmRuntime } from '../../runtime/rwm-runtime.js'

export const dragApi = {
  startDrag: (targetWinId: string) => {
    rwmRuntime.dispatch({
      targetWinId: targetWinId,
      subsystem: 'DRAG',
      cmd: 'ENABLE_DRAG',
    })
    rafRuntime.dispatch({ targetWinId: targetWinId, subsystem: 'RAF_DRAG', cmd: 'LOOP_DRAG' })
  },

  stopDrag: (targetWinId: string) => {
    const isNotDragging =!windowRegistry[targetWinId].getState().isDragging
    if (isNotDragging) return

    rwmRuntime.dispatch({
      targetWinId: targetWinId,
      subsystem: 'DRAG',
      cmd: 'DISABLE_DRAG',
    })
  },
}
