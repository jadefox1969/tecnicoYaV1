import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { clearSession, getUser } from '../services/authService'
import Navbar from '../components/Navbar'
import { listarServicios, type ServicioTecnico } from '../services/clienteService'
import {
  obtenerOfertasTecnico,
  toggleServicio,
  obtenerInteresados,
  responderSolicitud,
  contarPendientesTecnico,
  type OfertaTecnico,
  type ClienteInteresado,
} from '../services/tecnicoService'

const API = import.meta.env.VITE_API_BASE_URL as string

// ── Helpers ─────────────────────────────────────────────────────────────────

const EMOJI_MAP: Record<string, string> = {
  'construcción': '🏗️', 'construccion': '🏗️',
  'plomeria': '🔧',      'plomería': '🔧',
  'electricista': '⚡',
  'chaperia': '🔨',
  'mecanico': '🔩',      'mecánico': '🔩',
  'electronica': '💡',   'electrónica': '💡',
  'pintura': '🎨',
  'herreria': '⚒️',      'herrería': '⚒️',
  'jardineria': '🌱',    'jardinería': '🌱',
  'limpieza de casa': '🧹',
  'tec. computadoras': '💻',
  'fotografo': '📷',     'fotógrafo': '📷',
  'músico de eventos': '🎵', 'musico de eventos': '🎵',
}

function emojiServicio(nombre: string): string {
  return EMOJI_MAP[nombre.toLowerCase()] ?? '🔨'
}

function extraerCoordenadas(ubicacion: string | null): string | null {
  if (!ubicacion) return null
  const idx = ubicacion.indexOf('Coordenadas GPS: ')
  if (idx !== -1) return ubicacion.slice(idx + 'Coordenadas GPS: '.length).trim()
  return ubicacion
}

// ── Íconos ───────────────────────────────────────────────────────────────────

function IconBell() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
    </svg>
  )
}

function IconUser() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </svg>
  )
}

function IconCheck() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12"/>
    </svg>
  )
}

function IconXSmall() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  )
}

function IconPhone() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
      <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"/>
    </svg>
  )
}

function IconMapPin() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/>
    </svg>
  )
}

function IconChevronRight() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="9 18 15 12 9 6"/>
    </svg>
  )
}

// ── ServicioOfertaCard ───────────────────────────────────────────────────────

function ServicioOfertaCard({
  servicio,
  oferta,
  toggling,
  pendientes,
  aceptados,
  onToggle,
  onVerInteresados,
}: {
  servicio:         ServicioTecnico
  oferta:           OfertaTecnico | undefined
  toggling:         boolean
  pendientes:       number
  aceptados:        number
  onToggle:         (idServicio: number, estadoActual: string | undefined) => void
  onVerInteresados: (idServicio: number, nombre: string) => void
}) {
  const activo      = oferta?.estado === 'ACTIVO'
  const idServicio  = Number(servicio.idServicio)

  return (
    <div className="bg-white/80 rounded-3xl p-5 border border-white/60 shadow-sm flex flex-col gap-4">
      {/* Ícono + nombre */}
      <div className="flex items-center gap-3">
        <span className="text-3xl leading-none">{emojiServicio(servicio.nombreServicio)}</span>
        <div className="flex-1 min-w-0">
          <p className="font-black text-ink text-sm leading-tight">{servicio.nombreServicio}</p>
          <p className={`text-xs mt-0.5 font-medium ${activo ? 'text-accent' : 'text-ink-muted'}`}>
            {activo ? 'Activo' : oferta ? 'Desactivado' : 'Sin oferta'}
          </p>
        </div>
      </div>

      {/* Toggle */}
      <button
        onClick={() => onToggle(idServicio, oferta?.estado)}
        disabled={toggling}
        aria-label={activo ? 'Desactivar servicio' : 'Activar servicio'}
        className={`
          relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none self-start
          ${activo ? 'bg-accent' : 'bg-zinc-300'}
          ${toggling ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        `}
      >
        <span className={`
          inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200
          ${activo ? 'translate-x-6' : 'translate-x-1'}
        `} />
      </button>

      {/* Ver clientes */}
      {activo && (
        <>
          {pendientes > 0 && (
            <span className="self-start text-xs font-bold text-ink bg-brand px-2.5 py-1 rounded-full">
              {pendientes} cliente{pendientes > 1 ? 's' : ''} pendiente{pendientes > 1 ? 's' : ''}
            </span>
          )}
          {aceptados > 0 && (
            <span className="self-start text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
              {aceptados} solicitud{aceptados > 1 ? 'es' : ''} aceptada{aceptados > 1 ? 's' : ''}
            </span>
          )}
          <button
            onClick={() => onVerInteresados(idServicio, servicio.nombreServicio)}
            className="flex items-center justify-between text-xs font-bold text-accent hover:text-accent/70 transition-colors"
          >
            Ver clientes interesados
            <IconChevronRight />
          </button>
        </>
      )}
    </div>
  )
}

// ── ClienteCard ──────────────────────────────────────────────────────────────

function ClienteCard({
  cliente,
  idUsuario,
  onResponded,
}: {
  cliente:     ClienteInteresado
  idUsuario:   number
  onResponded: () => void
}) {
  const [loading,      setLoading]      = useState(false)
  const [fotoAmpliada, setFotoAmpliada] = useState(false)
  const fotoUrl = cliente.foto ? `${API}/cliente/${cliente.foto}` : null
  const coords  = extraerCoordenadas(cliente.ubicacion)

  async function handleDecision(decision: 'ACEPTO' | 'NOACEPTO') {
    setLoading(true)
    const res = await responderSolicitud(cliente.idSolicitud, idUsuario, decision)
    setLoading(false)
    if (res.success) {
      onResponded()
    } else {
      alert(res.message ?? 'Error al procesar la solicitud')
    }
  }

  return (
    <>
      {/* Visor de foto a pantalla completa */}
      {fotoAmpliada && fotoUrl && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
          onClick={() => setFotoAmpliada(false)}
        >
          <button
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white text-xl font-bold transition-colors"
            onClick={e => { e.stopPropagation(); setFotoAmpliada(false) }}
          >
            ✕
          </button>
          <img
            src={fotoUrl}
            alt={cliente.nombreCliente ?? 'Cliente'}
            className="max-h-[90vh] max-w-[95vw] object-contain rounded-2xl shadow-2xl"
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}

    <div className="flex flex-col gap-3 p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
      {/* Cabecera */}
      <div className="flex items-start gap-3">
        {fotoUrl ? (
          <img
            src={fotoUrl}
            alt=""
            onClick={() => setFotoAmpliada(true)}
            title="Ver foto"
            className="w-12 h-12 rounded-xl object-cover flex-shrink-0 bg-zinc-200 cursor-pointer hover:opacity-80 transition-opacity"
          />
        ) : (
          <div className="w-12 h-12 rounded-xl bg-zinc-200 flex items-center justify-center flex-shrink-0 text-xl">
            👤
          </div>
        )}
        <div className="flex-1 min-w-0">
          <p className="font-black text-sm text-ink leading-tight truncate">
            {cliente.nombreCliente || 'Cliente'}
          </p>
          <p className="text-xs text-ink-muted mt-0.5">
            {cliente.fechaRegistro
              ? new Date(cliente.fechaRegistro).toLocaleDateString('es-BO', { day: '2-digit', month: 'short', year: 'numeric' })
              : '—'}
          </p>
        </div>
        {cliente.estadoAceptacion === 'ACEPTO' && (
          <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full flex-shrink-0">
            Aceptado
          </span>
        )}
      </div>

      {/* Descripción */}
      {cliente.descripcionTrabajo && (
        <p className="text-xs text-ink-soft leading-relaxed line-clamp-3">{cliente.descripcionTrabajo}</p>
      )}

      {/* Teléfono */}
      {cliente.telefono && (
        <p className="text-xs text-ink-soft">
          <span className="font-bold text-ink">Celular: </span>{cliente.telefono}
        </p>
      )}

      {/* Contacto */}
      <div className="flex items-center gap-2">
        {cliente.telefono && (
          <a href={`tel:${cliente.telefono}`}
            className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-emerald-100 hover:text-emerald-600 flex items-center justify-center transition-colors text-ink-soft"
            title="Llamar">
            <IconPhone />
          </a>
        )}
        {coords && (
          <a href={`https://maps.google.com/?q=${coords}`}
            target="_blank" rel="noopener noreferrer"
            className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-blue-100 hover:text-blue-600 flex items-center justify-center transition-colors text-ink-soft"
            title="Ver ubicación">
            <IconMapPin />
          </a>
        )}
      </div>

      {/* Aceptar / Rechazar */}
      {cliente.estadoAceptacion === null && (
        <div className="flex gap-2">
          <button
            onClick={() => handleDecision('ACEPTO')}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-50 transition-colors"
          >
            <IconCheck /> Aceptar
          </button>
          <button
            onClick={() => handleDecision('NOACEPTO')}
            disabled={loading}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-zinc-200 text-ink text-xs font-bold hover:bg-zinc-300 disabled:opacity-50 transition-colors"
          >
            <IconXSmall /> Rechazar
          </button>
        </div>
      )}
    </div>
    </>
  )
}

// ── InteresadosDrawer ────────────────────────────────────────────────────────

function InteresadosDrawer({
  servicio,
  idUsuario,
  onClose,
  onDecision,
}: {
  servicio:   { idServicio: number; nombre: string }
  idUsuario:  number
  onClose:    () => void
  onDecision: () => void
}) {
  const [interesados, setInteresados] = useState<ClienteInteresado[]>([])
  const [cargando,    setCargando]    = useState(true)
  const [error,       setError]       = useState<string | null>(null)

  function cargar() {
    setCargando(true)
    setError(null)
    obtenerInteresados(servicio.idServicio, idUsuario)
      .then(res => {
        if (res.success) setInteresados(res.interesados)
        else setError(res.message)
        setCargando(false)
      })
      .catch(() => { setError('No se pudo conectar'); setCargando(false) })
  }

  function handleResponded() {
    cargar()
    onDecision()
  }

  useEffect(() => { cargar() }, [servicio.idServicio])

  return (
    <>
      <div className="fixed inset-0 bg-black/30 z-40" onClick={onClose} />
      <div className="fixed right-0 top-0 h-full w-full sm:w-[420px] bg-white z-50 flex flex-col shadow-2xl animate-[slideInRight_0.25s_ease-out]">

        {/* Header */}
        <div className="flex items-center gap-3 px-6 pt-6 pb-4 border-b border-zinc-100 flex-shrink-0">
          <div className="flex-1">
            <p className="text-xs font-bold text-ink-muted uppercase tracking-wide mb-0.5">
              {emojiServicio(servicio.nombre)} {servicio.nombre}
            </p>
            <h3 className="font-black text-ink text-lg leading-tight">Clientes interesados</h3>
            {!cargando && !error && (
              <p className="text-xs text-ink-muted mt-0.5">
                {interesados.length === 0
                  ? 'Sin solicitudes aún'
                  : `${interesados.length} solicitud${interesados.length > 1 ? 'es' : ''}`}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center transition-colors flex-shrink-0"
          >
            <IconXSmall />
          </button>
        </div>

        {/* Contenido */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {cargando && (
            <div className="py-16 flex flex-col items-center gap-3">
              <div className="w-8 h-8 rounded-full border-4 border-ink/20 border-t-ink animate-spin" />
              <p className="text-sm text-ink-muted">Cargando solicitudes…</p>
            </div>
          )}

          {!cargando && error && (
            <div className="py-16 flex flex-col items-center gap-3 text-center">
              <span className="text-3xl">⚠️</span>
              <p className="text-sm text-red-500">{error}</p>
              <button onClick={cargar} className="text-xs font-bold text-accent underline">Reintentar</button>
            </div>
          )}

          {!cargando && !error && interesados.length === 0 && (
            <div className="py-16 flex flex-col items-center gap-3 text-center">
              <span className="text-4xl">🔍</span>
              <p className="font-semibold text-ink-soft">Sin solicitudes aún</p>
              <p className="text-xs text-ink-muted">Cuando un cliente solicite este servicio aparecerá aquí</p>
            </div>
          )}

          {!cargando && !error && interesados.map(c => (
            <ClienteCard
              key={c.idSolicitud}
              cliente={c}
              idUsuario={idUsuario}
              onResponded={handleResponded}
            />
          ))}
        </div>
      </div>
    </>
  )
}

// ── TecnicoDashboardPage ─────────────────────────────────────────────────────

function TecnicoDashboardPage() {
  const navigate   = useNavigate()
  const user       = getUser()
  const idUsuario  = user?.idUsuario ?? 0
  const nombre     = user?.nombres ?? 'Técnico'

  const [cargando,        setCargando]        = useState(true)
  const [esTecnico,       setEsTecnico]       = useState(false)
  const [ofertas,         setOfertas]         = useState<OfertaTecnico[]>([])
  const [serviciosMaster, setServiciosMaster] = useState<ServicioTecnico[]>([])
  const [pendientesMapa,  setPendientesMapa]  = useState<Record<string, number>>({})
  const [aceptadosMapa,   setAceptadosMapa]   = useState<Record<string, number>>({})
  const [toggling,        setToggling]        = useState<Set<number>>(new Set())
  const [drawerServicio,  setDrawerServicio]  = useState<{ idServicio: number; nombre: string } | null>(null)
  const [perfilAbierto,   setPerfilAbierto]   = useState(false)
  const perfilRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!idUsuario) return
    let cancelado = false
    Promise.all([
      obtenerOfertasTecnico(idUsuario),
      listarServicios(),
      contarPendientesTecnico(idUsuario),
    ]).then(([ofertasRes, serviciosRes, pendientesRes]) => {
      if (cancelado) return
      if (ofertasRes.success) {
        setEsTecnico(ofertasRes.esTecnico)
        setOfertas(ofertasRes.data)
      }
      if (serviciosRes.success) {
        setServiciosMaster(serviciosRes.servicios)
      }
      if (pendientesRes.success) {
        setPendientesMapa(pendientesRes.mapaPendientes)
        setAceptadosMapa(pendientesRes.mapaAceptados)
      }
      setCargando(false)
    }).catch(() => {
      if (!cancelado) setCargando(false)
    })
    return () => { cancelado = true }
  }, [idUsuario])

  useEffect(() => {
    function onClickFuera(e: MouseEvent) {
      if (perfilRef.current && !perfilRef.current.contains(e.target as Node)) {
        setPerfilAbierto(false)
      }
    }
    if (perfilAbierto) document.addEventListener('mousedown', onClickFuera)
    return () => document.removeEventListener('mousedown', onClickFuera)
  }, [perfilAbierto])

  async function handleToggle(idServicio: number, estadoActual: string | undefined) {
    const nuevoEstado: 'ACTIVO' | 'DESACTIVADO' = estadoActual === 'ACTIVO' ? 'DESACTIVADO' : 'ACTIVO'

    setToggling(prev => new Set(prev).add(idServicio))

    // Actualización optimista
    setOfertas(prev => {
      const existe = prev.find(o => o.idServicio === idServicio)
      if (existe) {
        return prev.map(o => o.idServicio === idServicio ? { ...o, estado: nuevoEstado } : o)
      }
      return [...prev, { idOferta: 0, idServicio, fechaOferta: new Date().toISOString(), estado: nuevoEstado, nombreServicio: '' }]
    })

    const res = await toggleServicio(idUsuario, idServicio, nuevoEstado)

    if (!res.success) {
      alert(res.message ?? 'Error al actualizar el servicio')
      // Revertir
      setOfertas(prev => {
        if (estadoActual === undefined) return prev.filter(o => o.idServicio !== idServicio)
        return prev.map(o => o.idServicio === idServicio
          ? { ...o, estado: estadoActual as 'ACTIVO' | 'DESACTIVADO' }
          : o)
      })
    }

    setToggling(prev => { const s = new Set(prev); s.delete(idServicio); return s })
  }

  function refrescarPendientes() {
    contarPendientesTecnico(idUsuario).then(res => {
      if (res.success) {
        setPendientesMapa(res.mapaPendientes)
        setAceptadosMapa(res.mapaAceptados)
      }
    })
  }

  function handleLogout() {
    clearSession()
    navigate('/')
  }

  const activosCount = ofertas.filter(o => o.estado === 'ACTIVO').length

  const BG = 'radial-gradient(ellipse at 65% 35%, #FDE68A 0%, #FBBF24 40%, #F59E0B 100%)'

  const perfilDropdown = (
    <div ref={perfilRef} className="relative">
      <button
        onClick={() => setPerfilAbierto(p => !p)}
        className="w-9 h-9 rounded-full bg-brand flex items-center justify-center shadow-sm hover:opacity-80 transition-opacity"
      >
        <span className="font-black text-ink text-sm leading-none">{nombre.charAt(0).toUpperCase()}</span>
      </button>

      {perfilAbierto && (
        <div className="absolute right-0 top-12 w-72 bg-white rounded-2xl shadow-2xl border border-zinc-100 overflow-hidden z-50">

          {/* Cabecera */}
          <div className="flex flex-col items-center gap-2 px-6 pt-6 pb-5 bg-zinc-50 border-b border-zinc-100">
            <div className="w-16 h-16 rounded-full bg-brand flex items-center justify-center shadow-md ring-4 ring-brand/20">
              <span className="font-black text-ink text-2xl leading-none">{nombre.charAt(0).toUpperCase()}</span>
            </div>
            <div className="text-center">
              <p className="font-black text-ink text-base leading-tight">{user?.nombres} {user?.apellidos}</p>
              <p className="text-xs text-ink-muted mt-0.5">{user?.correoElectronico}</p>
            </div>
          </div>

          {/* Datos */}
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
              onClick={() => setPerfilAbierto(false)}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-ink-soft hover:bg-zinc-50 hover:text-ink transition-colors"
            >
              <IconUser /> Ver perfil
            </button>
            <div className="mx-4 my-1 h-px bg-zinc-100" />
            <button
              onClick={handleLogout}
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

  const navbarRightSlot = (
    <>
      <button
        onClick={() => navigate('/cliente')}
        className="hidden sm:flex items-center gap-1.5 px-3.5 h-9 rounded-full bg-black/10 hover:bg-black/20 text-ink text-xs font-bold transition-colors"
      >
        🙋 Quiero comprar/Quiero servicio tecnico
      </button>
      <button className="relative w-9 h-9 rounded-full bg-black/10 hover:bg-black/20 flex items-center justify-center text-ink transition-colors">
        <IconBell />
        <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 border-2 border-white" />
      </button>
      {perfilDropdown}
    </>
  )

  // ── Cargando ──────────────────────────────────────────────────────────────
  if (cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: BG }}>
        <div className="w-10 h-10 rounded-full border-4 border-white/40 border-t-white animate-spin" />
      </div>
    )
  }

  // ── Sin perfil de técnico ─────────────────────────────────────────────────
  if (!esTecnico) {
    return (
      <div className="min-h-screen flex flex-col" style={{ background: BG }}>
        <Navbar
          className="px-8 py-3 bg-white/70 backdrop-blur-sm border-b border-white/40 sticky top-0 z-30"
          tabs={[]}
          rightSlot={navbarRightSlot}
        />
        <main className="flex-1 flex items-center justify-center px-6">
          <div className="bg-white rounded-3xl p-10 text-center max-w-sm shadow-2xl ring-1 ring-black/5">
            <span className="text-5xl">👷</span>
            <h2 className="mt-4 font-black text-ink text-xl">Sin perfil de técnico</h2>
            <p className="mt-2 text-ink-soft text-sm leading-relaxed">
              Tu cuenta aún no está registrada como técnico. Completa tu registro para empezar a ofrecer servicios.
            </p>
            <button
              onClick={() => navigate('/registro-tecnico')}
              className="mt-6 w-full py-3 rounded-2xl bg-ink text-white font-black text-sm hover:bg-zinc-800 active:scale-[0.98] transition-all"
            >
              Registrarme como técnico
            </button>
          </div>
        </main>
      </div>
    )
  }

  // ── Dashboard principal ───────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex flex-col" style={{ background: BG }}>

      <Navbar
        className="px-8 py-3 bg-white/70 backdrop-blur-sm border-b border-white/40 sticky top-0 z-30"
        tabs={[]}
        rightSlot={navbarRightSlot}
      />

      <main className="flex-1 px-6 sm:px-8 py-8 overflow-y-auto">

        {/* Cabecera */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 bg-ink text-brand text-xs font-black px-3 py-1 rounded-full mb-3">
            <span>👷</span> Panel Técnico
          </div>
          <h1 className="text-3xl font-black text-ink">Hola, {nombre}</h1>
          <p className="text-ink-soft mt-1">
            {activosCount === 0
              ? 'Activa los servicios que deseas ofrecer'
              : `Tienes ${activosCount} servicio${activosCount > 1 ? 's' : ''} activo${activosCount > 1 ? 's' : ''}`}
          </p>
        </div>

        {/* Grid de servicios */}
        {serviciosMaster.length === 0 ? (
          <div className="py-16 flex flex-col items-center gap-3 text-center">
            <div className="w-8 h-8 rounded-full border-4 border-ink/20 border-t-ink animate-spin" />
            <p className="text-sm text-ink-muted">Cargando servicios…</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4">
            {serviciosMaster.map(s => {
              const idServicio = Number(s.idServicio)
              const oferta     = ofertas.find(o => o.idServicio === idServicio)
              return (
                <ServicioOfertaCard
                  key={s.idServicio}
                  servicio={s}
                  oferta={oferta}
                  toggling={toggling.has(idServicio)}
                  pendientes={pendientesMapa[String(idServicio)] ?? 0}
                  aceptados={aceptadosMapa[String(idServicio)] ?? 0}
                  onToggle={handleToggle}
                  onVerInteresados={(id, nom) => setDrawerServicio({ idServicio: id, nombre: nom })}
                />
              )
            })}
          </div>
        )}
      </main>

      {/* Drawer de clientes interesados */}
      {drawerServicio && (
        <InteresadosDrawer
          servicio={drawerServicio}
          idUsuario={idUsuario}
          onClose={() => setDrawerServicio(null)}
          onDecision={refrescarPendientes}
        />
      )}
    </div>
  )
}

export default TecnicoDashboardPage
