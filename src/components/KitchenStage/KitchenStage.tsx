import { useEffect, useRef, useState } from 'react'
import {
  getMood,
  getPatienceLeft,
  isWaitingForFood,
  type Customer,
} from '../../game/patience/patience'
import type { DayId } from '../../game/levels/dayContent'
import type { KitchenGame } from '../../game/scene/kitchenGame'
import { sceneEvents, type SceneTable } from '../../game/scene/sceneEvents'
import { SCENE_HEIGHT, SCENE_WIDTH } from '../../game/scene/sceneLayout'
import PatienceBar from '../PatienceBar/PatienceBar'
import './KitchenStage.css'
import { useSceneZoom } from './useSceneZoom'

interface KitchenStageProps {
  dayId: DayId
  customers: Customer[]
  seatedIds: number[]
}

function toSceneTable(customer: Customer): SceneTable {
  return {
    customerId: customer.id,
    table: customer.table,
    people: customer.people,
    mood: getMood(customer),
    patienceLeft: getPatienceLeft(customer),
    dish: customer.dish,
    isVip: customer.isVip,
    rating: customer.rating,
  }
}

function getSeatedTables(customers: Customer[], seatedIds: number[]): SceneTable[] {
  return seatedIds
    .flatMap((id) => customers.filter((customer) => customer.id === id))
    .map(toSceneTable)
}

function KitchenStage({ dayId, customers, seatedIds }: KitchenStageProps) {
  const parentRef = useRef<HTMLDivElement>(null)
  const gameRef = useRef<KitchenGame | null>(null)
  const [hasSceneError, setHasSceneError] = useState(false)
  const zoom = useSceneZoom()
  // A cena é criada uma vez por dia; depois disso ela só recebe eventos.
  const latestRef = useRef({ customers, seatedIds, zoom })

  useEffect(() => {
    latestRef.current = { customers, seatedIds, zoom }
  }, [customers, seatedIds, zoom])

  useEffect(() => {
    let isCancelled = false

    import('../../game/scene/kitchenGame')
      .then(({ createKitchenGame }) => {
        if (isCancelled || parentRef.current === null) {
          return
        }
        const latest = latestRef.current
        gameRef.current = createKitchenGame({
          parent: parentRef.current,
          day: dayId,
          zoom: latest.zoom,
          initialTables: getSeatedTables(latest.customers, latest.seatedIds),
        })
      })
      .catch(() => {
        // Sem a cena o jogo continua: missões, tabelas e editor não dependem dela.
        if (!isCancelled) {
          setHasSceneError(true)
        }
      })

    return () => {
      isCancelled = true
      gameRef.current?.destroy()
      gameRef.current = null
    }
  }, [dayId])

  useEffect(() => {
    gameRef.current?.setZoom(zoom)
  }, [zoom])

  useEffect(() => {
    sceneEvents.emit('tablesChanged', { tables: getSeatedTables(customers, seatedIds) })
  }, [customers, seatedIds])

  const seatedTables = getSeatedTables(customers, seatedIds)
  const otherTables = customers
    .filter((customer) => !seatedIds.includes(customer.id) && isWaitingForFood(customer))
    .map(toSceneTable)

  return (
    <section className="kitchen-stage" aria-label="Salão do restaurante">
      <div
        ref={parentRef}
        className="kitchen-stage__scene"
        style={{ width: SCENE_WIDTH * zoom, height: SCENE_HEIGHT * zoom }}
        aria-hidden="true"
      >
        {hasSceneError ? (
          <p className="kitchen-stage__error">
            Não foi possível desenhar a cozinha, mas você pode continuar jogando.
          </p>
        ) : null}
      </div>
      {seatedTables.map(({ table, mood, patienceLeft }) => (
        <PatienceBar
          key={table}
          table={table}
          mood={mood}
          patienceLeft={patienceLeft}
          isVisuallyHidden
        />
      ))}
      {otherTables.length > 0 ? (
        <div className="kitchen-stage__queue">
          <span className="kitchen-stage__queue-label">
            {seatedIds.length > 0 ? 'Mais mesas' : 'Salão'}
          </span>
          {otherTables.map(({ table, mood, patienceLeft }) => (
            <PatienceBar key={table} table={table} mood={mood} patienceLeft={patienceLeft} />
          ))}
        </div>
      ) : null}
    </section>
  )
}

export default KitchenStage
