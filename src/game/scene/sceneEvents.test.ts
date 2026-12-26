import { describe, expect, it, vi } from 'vitest'
import { sceneEvents } from './sceneEvents'

const query = { sql: 'SELECT 1', rows: [[1]], stockChanges: [] }

describe('sceneEvents', () => {
  it('delivers an event only to its listeners, until they unsubscribe', () => {
    const onQuery = vi.fn()
    const onFailure = vi.fn()
    const unsubscribe = sceneEvents.on('queryExecuted', onQuery)
    const unsubscribeFailure = sceneEvents.on('queryFailed', onFailure)

    sceneEvents.emit('queryExecuted', { ...query, command: 'select' })
    unsubscribe()
    sceneEvents.emit('queryExecuted', { ...query, command: 'delete' })
    unsubscribeFailure()

    expect(onQuery).toHaveBeenCalledExactlyOnceWith({ ...query, command: 'select' })
    expect(onFailure).not.toHaveBeenCalled()
  })
})
