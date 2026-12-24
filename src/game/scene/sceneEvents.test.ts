import { describe, expect, it, vi } from 'vitest'
import { sceneEvents } from './sceneEvents'

describe('sceneEvents', () => {
  it('delivers an event only to its listeners, until they unsubscribe', () => {
    const onQuery = vi.fn()
    const onFailure = vi.fn()
    const unsubscribe = sceneEvents.on('queryExecuted', onQuery)
    const unsubscribeFailure = sceneEvents.on('queryFailed', onFailure)

    sceneEvents.emit('queryExecuted', { command: 'select' })
    unsubscribe()
    sceneEvents.emit('queryExecuted', { command: 'delete' })
    unsubscribeFailure()

    expect(onQuery).toHaveBeenCalledExactlyOnceWith({ command: 'select' })
    expect(onFailure).not.toHaveBeenCalled()
  })
})
