/** Uma imagem nova em `docs/concept-art` entra na lista sozinha, sem mexer no código. */
const CONCEPT_ART_URLS = import.meta.glob<string>('/docs/concept-art/**/*.{png,gif}', {
  eager: true,
  query: '?url',
  import: 'default',
})

export function showConceptArt(container: HTMLElement) {
  for (const [path, url] of Object.entries(CONCEPT_ART_URLS)) {
    const name = path.replace('/docs/concept-art/', '')
    const image = document.createElement('img')
    image.src = url
    image.alt = `Arte conceitual ${name}`
    image.loading = 'lazy'

    const link = document.createElement('a')
    link.href = url
    link.target = '_blank'
    link.append(image)

    const caption = document.createElement('figcaption')
    caption.textContent = `${name} · clique para abrir no tamanho real`

    const figure = document.createElement('figure')
    figure.className = 'pixel-panel art-demo__card art-demo__concept'
    figure.append(link, caption)
    container.append(figure)
  }
}
