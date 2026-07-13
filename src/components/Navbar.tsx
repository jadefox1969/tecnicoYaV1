import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import TutorialModal from './TutorialModal'
import ServiciosModal from './ServiciosModal'

type NavTab = { id: string; label: string; active?: boolean; onClick?: () => void }

type NavbarProps = {
  tabs?:      NavTab[]
  rightSlot?: ReactNode
  className?: string
}

function Navbar({ tabs, rightSlot, className = 'px-10 py-5' }: NavbarProps) {
  const [showTutorial,  setShowTutorial]  = useState(false)
  const [showServicios, setShowServicios] = useState(false)

  return (
    <>
    <TutorialModal  isOpen={showTutorial}  onClose={() => setShowTutorial(false)} />
    <ServiciosModal isOpen={showServicios} onClose={() => setShowServicios(false)} />
    <nav className={`flex items-center justify-between ${className}`}>

      {/* Logo */}
      <Link to="/" className="flex items-center gap-2.5 flex-shrink-0">
        <div className="w-9 h-9 bg-ink rounded-lg flex items-center justify-center shadow-sm">
          <span className="text-brand font-black text-base leading-none">T</span>
        </div>
        <span className="font-bold text-lg text-ink tracking-tight">AquiHay360.com</span>
      </Link>

      {/* Centro: tabs de navegación o links públicos */}
      {tabs ? (
        <div className="flex items-center gap-1">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={t.onClick}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-150 ${
                t.active
                  ? 'bg-ink text-white shadow-sm'
                  : 'text-ink-soft hover:text-ink hover:bg-black/5'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-8">
          <button
            onClick={() => setShowTutorial(true)}
            className="text-sm font-medium text-ink-soft hover:text-ink transition-colors duration-150 bg-transparent border-none cursor-pointer p-0"
          >
            Cómo funciona
          </button>
          <button
            onClick={() => setShowServicios(true)}
            className="text-sm font-medium text-ink-soft hover:text-ink transition-colors duration-150 bg-transparent border-none cursor-pointer p-0"
          >
            Servicios
          </button>
        </div>
      )}

      {/* Derecha: slot opcional */}
      {rightSlot && (
        <div className="flex items-center gap-2">{rightSlot}</div>
      )}

    </nav>
    </>
  )
}

export default Navbar
