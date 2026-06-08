import { useEffect } from 'react'
import { useWorkspaceState } from './workspace-state.js'
import { wsApi } from './workspace-api.js'
import { appHistoryApi } from '../history/history-api.js'

export default function WorkspaceResizeListener() {
  const { wsElement } = useWorkspaceState()

  useEffect(() => {
    if (!wsElement) return

    const onResize = () => {
      wsApi.updateWsSize()
      /* FIND ME:
       * Shitty way to deal with history not being compatible with browser resize */
      appHistoryApi.clearHistory()
    }

    onResize()
    const observer = new ResizeObserver(onResize)

    observer.observe(wsElement)
    return () => observer.disconnect()
  }, [wsElement])

  return <></>
}
