import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Vem antes do App para que o CSS dos componentes possa ajustar as classes globais.
import './styles/global.css'
import App from './App'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element #root not found in index.html')
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
