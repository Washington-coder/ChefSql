import { createRoot } from 'react-dom/client'
import '../styles/global.css'
import ArtDemo from './ArtDemo'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element #root not found in art-demo.html')
}

createRoot(rootElement).render(<ArtDemo />)
