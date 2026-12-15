import { useState, useEffect, useRef } from 'react'
import type { Usuario } from '../services/authService'

function IconUser() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </svg>
  )
}

type PerfilDropdownProps = {
  user: Usuario | null
  onLogout: () => void
  avatarBgClass?:  string
  avatarTextClass?: string
}

function PerfilDropdown({
  user,
  onLogout,
  avatarBgClass  = 'bg-ink',
  avatarTextClass = 'text-brand',
}: PerfilDropdownProps) {
  const [abierto, setAbierto] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const nombre = user?.nombres ?? 'Usuario'

  useEffect(() => {
    function onClickFuera(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setAbierto(false)
      }
    }
    if (abierto) document.addEventListener('mousedown', onClickFuera)
    return () => document.removeEventListener('mousedown', onClickFuera)
  }, [abierto])

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setAbierto(a => !a)}
        className={`w-9 h-9 rounded-full ${avatarBgClass} flex items-center justify-center shadow-sm hover:opacity-80 transition-opacity`}
      >
        <span className={`font-black ${avatarTextClass} text-sm leading-none`}>
          {nombre.charAt(0).toUpperCase()}
        </span>
      </button>

      {abierto && (
        <div className="absolute right-0 top-12 w-72 bg-white rounded-2xl shadow-2xl border border-zinc-100 overflow-hidden z-50">
          {/* Cabecera del perfil */}
          <div className="flex flex-col items-center gap-2 px-6 pt-6 pb-5 bg-zinc-50 border-b border-zinc-100">
            <div className={`w-16 h-16 rounded-full ${avatarBgClass} flex items-center justify-center shadow-md ring-4 ring-brand/20`}>
              <span className={`font-black ${avatarTextClass} text-2xl leading-none`}>
                {nombre.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="text-center">
              <p className="font-black text-ink text-base leading-tight">
                {user?.nombres} {user?.apellidos}
              </p>
              <p className="text-xs text-ink-muted mt-0.5">{user?.correoElectronico}</p>
            </div>
          </div>

          {/* Datos adicionales */}
          <div className="px-4 py-3 border-b border-zinc-100 flex flex-col gap-1.5">
            {[
              { label: 'CI',      valor: user?.ci         },
              { label: 'Celular', valor: user?.nroCelular },
              { label: 'Estado',  valor: user?.estado     },
            ].map(({ label, valor }) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-ink-muted uppercase tracking-wide">{label}</span>
                <span className="text-xs font-medium text-ink">{valor ?? '—'}</span>
              </div>
            ))}
          </div>

          {/* Acciones */}
          <div className="py-2">
            <button
              onClick={() => setAbierto(false)}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-ink-soft hover:bg-zinc-50 hover:text-ink transition-colors"
            >
              <IconUser />
              Ver perfil
            </button>
            <div className="mx-4 my-1 h-px bg-zinc-100" />
            <button
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
              </svg>
              Cerrar sesión
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default PerfilDropdown
