import {
  SPRITES_URL,
  type SpriteAnimation,
  type SpriteManifest,
  type SpriteSheet,
} from '../game/scene/artAssets'
import { getFrameAt, getFrameRect } from './spriteFrames'

const PREVIEW_SIZE = 128
const GRID_COLOR = '#ff6b35'

interface PlayingAnimation {
  animation: SpriteAnimation
  drawFrame: (frame: number) => void
  startedAt: number
}

/** Mostra tudo o que está no `sprites.json`. Uma folha nova aparece aqui sem mexer no código. */
export async function startSpriteGallery(sheetButtons: HTMLElement, gallery: HTMLElement) {
  const response = await fetch(`${SPRITES_URL}/sprites.json`, { cache: 'no-store' })
  const manifest = (await response.json()) as SpriteManifest
  const sheetNames = Object.keys(manifest).sort()
  let playing: PlayingAnimation[] = []

  for (const name of sheetNames) {
    const button = createButton(name)
    button.addEventListener('click', () => (window.location.hash = name))
    sheetButtons.append(button)
  }

  function getSelectedSheet() {
    const name = window.location.hash.slice(1)
    return sheetNames.includes(name) ? name : sheetNames[0]
  }

  async function showSelectedSheet() {
    const name = getSelectedSheet()
    const image = await loadImage(`${SPRITES_URL}/${manifest[name].file}`)
    // Enquanto a imagem carregava, outra folha pode ter sido escolhida.
    if (name !== getSelectedSheet()) {
      return
    }

    for (const button of sheetButtons.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.textContent === name))
    }
    if (image === null) {
      playing = []
      gallery.replaceChildren(`Não foi possível abrir ${manifest[name].file}.`)
      return
    }
    const cards = createCards(manifest[name], image)
    playing = cards.playing
    gallery.replaceChildren(...cards.elements)
  }

  function drawPlayingAnimations(now: number) {
    for (const { animation, drawFrame, startedAt } of playing) {
      drawFrame(getFrameAt(animation, Math.max(0, now - startedAt)))
    }
    requestAnimationFrame(drawPlayingAnimations)
  }

  window.addEventListener('hashchange', () => void showSelectedSheet())
  await showSelectedSheet()
  if (window.location.hash !== '') {
    sheetButtons.scrollIntoView()
  }
  requestAnimationFrame(drawPlayingAnimations)
}

function createCards(sheet: SpriteSheet, image: HTMLImageElement) {
  const playing: PlayingAnimation[] = []
  const elements: HTMLElement[] = []
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  for (const [name, animation] of Object.entries(sheet.animations ?? {})) {
    const { start, end, frameRate, repeat } = animation
    const { canvas, drawFrame } = createFrameCanvas(sheet, image)
    // Quem prefere menos movimento vê o primeiro quadro parado e só anima o que clicar.
    const startedAt = prefersReducedMotion ? Infinity : performance.now()
    const entry: PlayingAnimation = { animation, drawFrame, startedAt }
    playing.push(entry)

    const card = createButton('')
    card.className = 'pixel-panel art-demo__card'
    card.append(
      canvas,
      createText('strong', name),
      createText('span', `quadros ${start}–${end} · ${frameRate} por segundo`),
      createText('span', repeat === -1 ? 'repete sempre' : 'toca uma vez: clique para rever'),
    )
    card.addEventListener('click', () => (entry.startedAt = performance.now()))
    elements.push(card)
  }

  for (const [name, frame] of Object.entries(sheet.frames ?? {})) {
    const { canvas, drawFrame } = createFrameCanvas(sheet, image)
    drawFrame(frame)
    elements.push(createFigure(canvas, name, `quadro ${frame}`))
  }

  const size = `${image.width}×${image.height}, quadros de ${sheet.frameWidth}×${sheet.frameHeight}`
  const fullSheet = createFigure(createSheetCanvas(sheet, image), 'Folha inteira', size)
  fullSheet.classList.add('art-demo__card--full')
  elements.push(fullSheet)

  return { elements, playing }
}

function createFrameCanvas(sheet: SpriteSheet, image: HTMLImageElement) {
  const { frameWidth, frameHeight } = sheet
  // Só números inteiros: com zoom quebrado, os pixels ficam tortos.
  const zoom = Math.max(1, Math.floor(PREVIEW_SIZE / Math.max(frameWidth, frameHeight)))
  const { canvas, context } = createCanvas(frameWidth * zoom, frameHeight * zoom)

  function drawFrame(frame: number) {
    const { x, y, width, height } = getFrameRect(sheet, frame, image.width)
    context?.clearRect(0, 0, canvas.width, canvas.height)
    context?.drawImage(image, x, y, width, height, 0, 0, canvas.width, canvas.height)
  }

  return { canvas, drawFrame }
}

/** A grade numerada serve para escolher o `start` e o `end` de cada animação. */
function createSheetCanvas(sheet: SpriteSheet, image: HTMLImageElement): HTMLCanvasElement {
  const zoom = 2
  const { canvas, context } = createCanvas(image.width * zoom, image.height * zoom)
  if (context === null) {
    return canvas
  }
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  context.strokeStyle = GRID_COLOR
  context.fillStyle = GRID_COLOR
  context.font = '10px monospace'

  const frameCount =
    Math.floor(image.width / sheet.frameWidth) * Math.floor(image.height / sheet.frameHeight)
  for (let frame = 0; frame < frameCount; frame++) {
    const { x, y, width, height } = getFrameRect(sheet, frame, image.width)
    context.strokeRect(x * zoom + 0.5, y * zoom + 0.5, width * zoom - 1, height * zoom - 1)
    context.fillText(String(frame), x * zoom + 3, y * zoom + 11)
  }
  return canvas
}

function createCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (context !== null) {
    context.imageSmoothingEnabled = false
  }
  return { canvas, context }
}

function createFigure(canvas: HTMLCanvasElement, name: string, detail: string): HTMLElement {
  const figure = document.createElement('figure')
  figure.className = 'pixel-panel art-demo__card'
  figure.append(canvas, createText('strong', name), createText('span', detail))
  return figure
}

function createText(tag: 'strong' | 'span', text: string): HTMLElement {
  const element = document.createElement(tag)
  element.textContent = text
  return element
}

function createButton(label: string): HTMLButtonElement {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'pixel-button'
  button.textContent = label
  return button
}

function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => resolve(null)
    image.src = url
  })
}
