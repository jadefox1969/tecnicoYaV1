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

function Navbar({ tabs, rightSlot, className = 'px-4 sm:px-10 py-4 sm:py-5' }: NavbarProps) {
  const [showTutorial,  setShowTutorial]  = useState(false)
  const [showServicios, setShowServicios] = useState(false)
  const [showMobileMenu, setShowMobileMenu] = useState(false)

  return (
    <>
    <TutorialModal  isOpen={showTutorial}  onClose={() => setShowTutorial(false)} />
    <ServiciosModal isOpen={showServicios} onClose={() => setShowServicios(false)} />
    <nav className={`relative flex items-center justify-between gap-3 ${className}`}>

      {/* Logo */}
      <Link to="/" className="flex items-center gap-2 sm:gap-2.5 flex-shrink-0 min-w-0">
        <div className="w-8 h-8 sm:w-9 sm:h-9 bg-ink rounded-lg flex items-center justify-center shadow-sm flex-shrink-0">
          <span className="text-brand font-black text-sm sm:text-base leading-none">T</span>
        </div>
        <span className="font-bold text-base sm:text-lg text-ink tracking-tight truncate">AquiHay360.com</span>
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
        <>
          {/* Links públicos: visibles desde sm en adelante */}
          <div className="hidden sm:flex items-center gap-6 lg:gap-8">
            <button
              onClick={() => setShowTutorial(true)}
              className="text-sm font-medium text-ink-soft hover:text-ink transition-colors duration-150 bg-transparent border-none cursor-pointer p-0 whitespace-nowrap"
            >
              Cómo funciona
            </button>
            <button
              onClick={() => setShowServicios(true)}
              className="text-sm font-medium text-ink-soft hover:text-ink transition-colors duration-150 bg-transparent border-none cursor-pointer p-0 whitespace-nowrap"
            >
              Servicios
            </button>
          </div>

          {/* Menú compacto: solo en mobile */}
          <button
            onClick={() => setShowMobileMenu(v => !v)}
            aria-label="Abrir menú"
            aria-expanded={showMobileMenu}
            className="sm:hidden flex items-center justify-center w-9 h-9 rounded-lg text-ink-soft hover:text-ink hover:bg-black/5 transition-colors duration-150 flex-shrink-0"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current stroke-2" aria-hidden="true">
              {showMobileMenu ? (
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              )}
            </svg>
          </button>

          {showMobileMenu && (
            <div className="sm:hidden absolute top-full left-0 right-0 mt-1 mx-3 bg-white rounded-2xl shadow-xl ring-1 ring-black/5 overflow-hidden z-40">
              <button
                onClick={() => { setShowMobileMenu(false); setShowTutorial(true) }}
                className="w-full text-left px-5 py-3.5 text-sm font-medium text-ink-soft hover:bg-black/5 hover:text-ink transition-colors duration-150 border-b border-black/5"
              >
                Cómo funciona
              </button>
              <button
                onClick={() => { setShowMobileMenu(false); setShowServicios(true) }}
                className="w-full text-left px-5 py-3.5 text-sm font-medium text-ink-soft hover:bg-black/5 hover:text-ink transition-colors duration-150"
              >
                Servicios
              </button>
            </div>
          )}
        </>
      )}

      {/* Derecha: slot opcional */}
      {rightSlot && (
        <div className="flex items-center gap-2 flex-shrink-0">{rightSlot}</div>
      )}

    </nav>
    </>
  )
}

export default Navbar
