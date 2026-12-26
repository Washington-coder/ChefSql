import { useEffect, useRef, useState } from 'react'
import PixelIcon from '../components/PixelIcon/PixelIcon'
import { useSceneSize } from '../components/KitchenStage/useSceneSize'
import { DISH_ART } from '../game/art/dishes'
import { FOOD_ART } from '../game/art/foods'
import { ICON_ART } from '../game/art/icons'
import type { PixelArt } from '../game/art/pixelArt'
import { DAY_CONTENT, DAY_IDS, type DayId } from '../game/levels/dayContent'
import { createKitchenGame, type KitchenGame } from '../game/scene/kitchenGame'
import { getSampleTables } from '../game/scene/sampleTables'
import './ArtDemo.css'
import { DEMO_ACTIONS } from './demoActions'

/** Um desenho novo em `src/game/art` entra na galeria sozinho. */
const GALLERY: { id: string; title: string; drawings: Record<string, PixelArt> }[] = [
  { id: 'dishes', title: 'Pratos', drawings: DISH_ART },
  { id: 'foods', title: 'Ingredientes', drawings: FOOD_ART },
  { id: 'icons', title: 'Ícones', drawings: ICON_ART },
]

/** Uma imagem nova em `docs/concept-art` entra na lista sozinha, sem mexer no código. */
const CONCEPT_ART_URLS = import.meta.glob<string>('/docs/concept-art/**/*.{png,gif}', {
  eager: true,
  query: '?url',
  import: 'default',
})

function ArtDemo() {
  const [dayId, setDayId] = useState<DayId>(1)

  useEffect(() => {
    // A galeria só existe depois do primeiro desenho da página, tarde demais para o navegador.
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView()
  }, [])

  return (
    <main className="art-demo" data-day={dayId}>
      <header className="art-demo__section">
        <h1>Demonstração da arte</h1>
        <div className="art-demo__buttons" role="group" aria-label="Cenário">
          {DAY_IDS.map((id) => (
            <button
              key={id}
              type="button"
              className="pixel-button"
              aria-pressed={id === dayId}
              onClick={() => setDayId(id)}
            >
              Dia {id}
            </button>
          ))}
        </div>
      </header>

      <DemoScene key={dayId} dayId={dayId} />

      <section className="art-demo__section">
        <h2>{DAY_CONTENT[dayId].title}: animações</h2>
        <p>
          Clique para ver a reação da cozinha. INSERT, UPDATE e DELETE mexem nas prateleiras do Dia
          3; nos outros dias, na geladeira.
        </p>
        <div className="art-demo__buttons">
          {DEMO_ACTIONS.map(({ label, play }) => (
            <button key={label} type="button" className="pixel-button" onClick={() => play(dayId)}>
              {label}
            </button>
          ))}
        </div>
      </section>

      {GALLERY.map(({ id, title, drawings }) => (
        <section key={id} id={id} className="art-demo__section">
          <h2>{title}</h2>
          <div className="art-demo__gallery">
            {Object.entries(drawings).map(([name, art]) => (
              <figure key={name} className="art-demo__card">
                <PixelIcon art={art} scale={5} />
                <figcaption>{name}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}

      <section id="concept-art" className="art-demo__section">
        <h2>Artes conceituais</h2>
        <div className="art-demo__concepts">
          {Object.entries(CONCEPT_ART_URLS).map(([path, url]) => {
            const name = path.replace('/docs/concept-art/', '')
            return (
              <figure key={path}>
                <a href={url} target="_blank">
                  <img src={url} alt={`Arte conceitual ${name}`} loading="lazy" />
                </a>
                <figcaption>{name}</figcaption>
              </figure>
            )
          })}
        </div>
      </section>
    </main>
  )
}

/** A mesma cena do jogo, com clientes de exemplo. */
function DemoScene({ dayId }: { dayId: DayId }) {
  const parentRef = useRef<HTMLDivElement>(null)
  const gameRef = useRef<KitchenGame | null>(null)
  const size = useSceneSize()
  const [initialSize] = useState(size)

  useEffect(() => {
    if (parentRef.current === null) {
      return
    }
    const game = createKitchenGame({
      parent: parentRef.current,
      day: dayId,
      size: initialSize,
      initialTables: getSampleTables(dayId),
    })
    gameRef.current = game
    return () => game.destroy()
  }, [dayId, initialSize])

  useEffect(() => {
    gameRef.current?.resize(size)
  }, [size])

  return (
    <div
      ref={parentRef}
      className="art-demo__scene"
      style={{ height: size.height / size.pixelRatio }}
    />
  )
}

export default ArtDemo
