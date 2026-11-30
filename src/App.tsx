
// Hooks de React:
// - useState: guarda datos que cambian con el tiempo y provocan que la pantalla se actualice
// - useRef: guarda un valor mutable entre renderizados sin provocar un nuevo render (aquí, el ID del temporizador)
// - useEffect: ejecuta efectos secundarios y permite limpiar recursos al desmontar el componente
import { useState, useRef, useEffect } from 'react'

// Herramientas de React Router para navegar entre páginas sin recargar el navegador
import { Routes, Route, Link, useNavigate } from 'react-router-dom'

// Componentes reutilizables de la interfaz
import seedEntries from './data/entries.ts'
import Header from './components/Header.tsx'
import AboutSection from './components/AboutSection.tsx'
import Footer from './components/Footer.tsx'
import WelcomeSection from './components/WelcomeSection.tsx'
import EntryCard from './components/EntryCard.tsx'
import NewEntryForm from './components/NewEntryForm.tsx'
import type { Mood } from './types.ts'

// Tipo de TypeScript que define la estructura de cada entrada (id, title, date, summary)
import type { Entry } from './types.ts'

// Página de inicio: recibe por props el número total de entradas para mostrarlo
function Home({ entryCount }: { entryCount: number }) {
  return (
    <>
      <Header />
      <main>
        <section>
          <WelcomeSection />
          {/* Muestra el contador dinámico usando singular ("entry") o plural ("entries") según la cantidad */}
          <p>
            You have {entryCount} {entryCount === 1 ? 'entry' : 'entries'}
          </p>
        </section>
      </main>
      <Footer />
    </>
  )
}

// Página "About": muestra información sobre la aplicación y un enlace para volver al inicio
function About() {
  return (
    <>
      <header>
        <nav>
          <Link to="/">Back to Home</Link>
        </nav>
      </header>
      <main>
        <AboutSection />
      </main>
      <Footer />
    </>
  )
}

// Definición de los props que necesita la página de listado de entradas
interface EntriesPageProps {
  entries: Entry[]           // Lista completa de entradas guardadas
  onClearEntries: () => void // Función para borrar todas las entradas
  statusMessage: string      // Mensaje temporal de confirmación (ej. "Entry added!")
}

// Página que muestra todas las entradas guardadas
function EntriesPage({
  entries,
  onClearEntries,
  statusMessage,
}: EntriesPageProps) {
  return (
    <>
      <Header />
      <main>
        {/* Renderizado condicional: solo muestra el aviso si statusMessage tiene texto */}
        {statusMessage && <p role="status">{statusMessage}</p>}

        {/* Muestra el total de entradas en el encabezado */}
        <h2>All Entries ({entries.length})</h2>

        {/* El botón "Clear All" solo aparece si hay al menos una entrada que borrar */}
        {entries.length > 0 && (
          <button type="button" onClick={onClearEntries}>
            Clear All
          </button>
        )}

        {/* Operador ternario: si no hay entradas muestra el estado vacío; si hay, las recorre con .map() */}
        {entries.length === 0 ? (
          <p>
            No entries yet.{' '}
            <Link to="/entries/new">Create your first entry</Link>.
          </p>
        ) : (
          entries.map((e) => <EntryCard key={e.id} entry={e} />)
        )}
      </main>
      <Footer />
    </>
  )
}

// Página del formulario para crear una entrada nueva: recibe la función onAddEntry y se la pasa al formulario
function NewEntryPage({
  onAddEntry,
}: {
  onAddEntry: (title: string, content: string, mood: Mood, tags: string[]) => void
}) {
  return (
    <>
      <Header />
      <main>
        <h2>New Entry</h2>
        <NewEntryForm onAddEntry={onAddEntry} />
      </main>
      <Footer />
    </>
  )
}

// Componente principal: actúa como "única fuente de verdad" donde vive el estado global de la app
export default function App() {
  // Estado principal con la lista de entradas; empieza como un array vacío ([])
const [entries, setEntries] = useState<Entry[]>(seedEntries) 
 // Estado para el mensaje temporal que aparece tras guardar una entrada
  const [statusMessage, setStatusMessage] = useState<string>('')
  // Referencia para guardar el identificador del setTimeout y poder cancelarlo si hace falta
  const timeoutRef = useRef<number | null>(null)
  // Hook de React Router que permite redirigir al usuario por código a otra ruta
  const navigate = useNavigate()
  // Efecto de limpieza: si el componente App se desmonta antes de que acabe el temporizador, lo cancela para evitar fugas de memoria
  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  // Función que se ejecuta al enviar el formulario de nueva entrada
  function handleAddEntry(
    title: string,
    content: string,
    mood: Mood,
    tags: string[],
  ) {
    // 1. Construye el nuevo objeto Entry con todos los campos actualizados de la interfaz
    const newEntry: Entry = {
      id: Date.now(), 
      title,
      summary: content, 
      mood, 
      tags, // Array de etiquetas limpias en minúsculas
      createdAt: new Date().toISOString(), // Marca de tiempo completa en formato ISO 8601
    }
    // 2. Añade la nueva entrada al principio del array usando el estado anterior (prev) de forma segura
    setEntries((prev) => [newEntry, ...prev])
    // 3. Muestra el mensaje de confirmación y programa su ocultación automática a los 2,5 segundos (2500 ms)
    setStatusMessage('Entry added!')
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current) // Reinicia el temporizador si ya había uno activo
    }
    timeoutRef.current = window.setTimeout(() => {
      setStatusMessage('')
    }, 2500)
    // 4. Redirige automáticamente a la vista de todas las entradas
    navigate('/entries')
  }

  // Función que vacía por completo la lista de entradas al pulsar "Clear All"
  function handleClearEntries() {
    setEntries([])
  }
  return (
    <Routes>
      <Route path="/" element={<Home entryCount={entries.length} />} />
      <Route path="/about" element={<About />} />
      <Route
        path="/entries"
        element={
          <EntriesPage
            entries={entries}
            onClearEntries={handleClearEntries}
            statusMessage={statusMessage}
          />
        }
      />
      <Route
        path="/entries/new"
        element={<NewEntryPage onAddEntry={handleAddEntry} />}
      />
    </Routes>
  )
}