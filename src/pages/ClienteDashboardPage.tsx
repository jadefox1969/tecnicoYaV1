import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { clearSession, getUser } from '../services/authService'
import Navbar from '../components/Navbar'
import { listarSolicitudes, obtenerTecnicosAceptaron, contarTecnicosPorServicio, anularSolicitud, listarServicios, crearSolicitud, obtenerTecnicosInteresados, eliminarAceptacion, calificarSolicitud, type Solicitud, type ServicioTecnico, type TecnicoInteresado } from '../services/clienteService'
import { esUsuarioTecnico } from '../services/tecnicoService'

// ── Íconos ─────────────────────────────────────────────────────────────────

function IconSearch() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  )
}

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

function IconWrench() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
    </svg>
  )
}

function IconTrash() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
    </svg>
  )
}



function IconPlus() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
    </svg>
  )
}

// ── Helpers ────────────────────────────────────────────────────────────────

// Extrae solo las coordenadas del formato "Coordenadas GPS: -17.xxx, -66.xxx"
function extraerCoordenadas(ubicacion: string | null): string | null {
  if (!ubicacion) return null
  const idx = ubicacion.indexOf('Coordenadas GPS: ')
  if (idx !== -1) return ubicacion.slice(idx + 'Coordenadas GPS: '.length).trim()
  return ubicacion
}

// ── Tipos ───────────────────────────────────────────────────────────────────


// Normaliza el estado raw de la API a un valor canónico para el badge
function normalizarEstado(estado: string | null): string {
  const s = (estado ?? '').toLowerCase().trim()
  if (s === 'en proceso' || s === 'en-proceso') return 'en-proceso'
  if (s === 'completado')                        return 'completado'
  if (s === 'cancelado' || s === 'anulado' || s === 'eliminado') return 'cancelado'
  return 'pendiente'
}

// ── Badge de estado ─────────────────────────────────────────────────────────

function EstadoBadge({ estado }: { estado: string | null }) {
  const map: Record<string, { label: string; cls: string }> = {
    'en-proceso': { label: 'En Proceso',  cls: 'bg-blue-100 text-blue-700'        },
    pendiente:    { label: 'Pendiente',   cls: 'bg-amber-100 text-amber-700'      },
    completado:   { label: 'Completado',  cls: 'bg-emerald-100 text-emerald-700'  },
    cancelado:    { label: 'Cancelado',   cls: 'bg-red-100 text-red-600'          },
  }
  const key = normalizarEstado(estado)
  const { label, cls } = map[key] ?? map['pendiente']
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${cls}`}>
      {label}
    </span>
  )
}

// ── Modal técnicos interesados ──────────────────────────────────────────────

function ModalTecnicosInteresados({
  idSolicitud,
  nombreServicio,
  onClose,
}: {
  idSolicitud: number
  nombreServicio: string
  onClose: () => void
}) {
  const [tecnicos, setTecnicos] = useState<TecnicoInteresado[]>([])
  const [cargando, setCargando] = useState(true)
  const [error,    setError]    = useState<string | null>(null)

  useEffect(() => {
    let cancelado = false
    obtenerTecnicosInteresados(idSolicitud)
      .then(res => {
        if (cancelado) return
        if (res.success) setTecnicos(res.tecnicos)
        else setError(res.message)
        setCargando(false)
      })
      .catch(() => {
        if (cancelado) return
        setError('No se pudo conectar con el servidor.')
        setCargando(false)
      })
    return () => { cancelado = true }
  }, [idSolicitud])

  async function handleEliminar(idAceptacion: number) {
    const res = await eliminarAceptacion(idAceptacion)
    if (res.success) {
      setTecnicos(prev => prev.filter(t => t.idAceptacionSolicitudServicio !== idAceptacion))
    }
  }

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed top-0 right-0 bottom-0 z-50 w-full sm:w-[420px] bg-white shadow-2xl flex flex-col animate-[slideInRight_0.25s_ease-out]">

        {/* Encabezado */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-zinc-100 flex-shrink-0">
          <div>
            <p className="text-xs font-bold text-ink-muted uppercase tracking-wide mb-0.5">Solicitud</p>
            <h3 className="font-black text-ink text-lg leading-tight">Tiendas o Técnicos Interesados</h3>
            <p className="text-xs text-ink-muted mt-0.5">{nombreServicio}</p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-zinc-100 flex items-center justify-center text-ink-muted hover:bg-zinc-200 transition-colors font-bold flex-shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Contador */}
        {!cargando && !error && (
          <div className="px-6 py-3 bg-zinc-50 border-b border-zinc-100 flex-shrink-0">
            <p className="text-xs text-ink-muted">
              <span className="font-bold text-ink text-sm">{tecnicos.length}</span>
              {' '}técnico{tecnicos.length !== 1 ? 's' : ''} interesado{tecnicos.length !== 1 ? 's' : ''}
            </p>
          </div>
        )}

        {/* Lista scrolleable */}
        <div className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-3">
          {cargando && (
            <p className="text-sm text-ink-muted text-center py-12">Cargando técnicos…</p>
          )}
          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-center">{error}</p>
          )}
          {!cargando && !error && tecnicos.length === 0 && (
            <div className="flex flex-col items-center gap-3 py-16 text-center">
              <div className="w-16 h-16 rounded-full bg-zinc-100 flex items-center justify-center text-3xl">🔍</div>
              <p className="font-bold text-ink">Aún no hay técnicos interesados</p>
              <p className="text-xs text-ink-muted max-w-[220px]">Los técnicos disponibles verán tu solicitud y se postularán pronto.</p>
            </div>
          )}
          {tecnicos.map(t => (
            <div key={t.idAceptacionSolicitudServicio} className="bg-white rounded-2xl border border-zinc-200 p-4 flex flex-col gap-2 shadow-sm">
              {/* Nombre + acciones */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-ink-muted uppercase tracking-wide">Técnico</p>
                  <p className="font-bold text-ink">{t.nombres} {t.apellidos}</p>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0 mt-1">
                  {t.nroCelular && (
                    <a href={`tel:${t.nroCelular}`}
                      className="w-9 h-9 rounded-full bg-zinc-100 hover:bg-emerald-100 hover:text-emerald-600 flex items-center justify-center transition-colors text-ink-soft"
                      title="Llamar">
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                        <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"/>
                      </svg>
                    </a>
                  )}
                  {t.ubicacion && (
                    <a href={`https://maps.google.com/?q=${extraerCoordenadas(t.ubicacion)}`}
                      target="_blank" rel="noopener noreferrer"
                      className="w-9 h-9 rounded-full bg-zinc-100 hover:bg-blue-100 hover:text-blue-600 flex items-center justify-center transition-colors text-ink-soft"
                      title="Ver en mapa">
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                        <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/>
                      </svg>
                    </a>
                  )}
                  <button
                    onClick={() => handleEliminar(t.idAceptacionSolicitudServicio)}
                    className="w-9 h-9 rounded-full bg-zinc-100 hover:bg-red-100 hover:text-red-500 flex items-center justify-center transition-colors text-ink-soft"
                    title="Eliminar interés">
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                      <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
                    </svg>
                  </button>
                </div>
              </div>
              {t.direccion && (
                <p className="text-sm">
                  <span className="font-bold text-ink">Descripcion: </span>
                  <span className="text-ink-soft">{t.direccion}</span>
                </p>
              )}
              {t.nroCelular && (
                <p className="text-sm">
                  <span className="font-bold text-ink">Celular: </span>
                  <span className="text-ink-soft">{t.nroCelular}</span>
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

// ── Estrellas de calificación ───────────────────────────────────────────────

function Estrellas({ valor, onChange, tamano = 'sm' }: { valor: number; onChange?: (v: number) => void; tamano?: 'sm' | 'lg' }) {
  const [hover, setHover] = useState(0)
  const interactivo = !!onChange
  const size = tamano === 'lg' ? 'w-8 h-8' : 'w-4 h-4'

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(n => {
        const activa = n <= (hover || valor)
        return (
          <button
            key={n}
            type="button"
            disabled={!interactivo}
            onClick={() => onChange?.(n)}
            onMouseEnter={() => interactivo && setHover(n)}
            onMouseLeave={() => interactivo && setHover(0)}
            className={interactivo ? 'cursor-pointer' : 'cursor-default'}
          >
            <svg viewBox="0 0 24 24" className={`${size} transition-colors ${activa ? 'fill-brand' : 'fill-zinc-200'}`}>
              <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
            </svg>
          </button>
        )
      })}
    </div>
  )
}

// ── Modal calificar servicio ────────────────────────────────────────────────

function ModalCalificar({
  idSolicitud,
  nombreServicio,
  yaCompletado,
  onClose,
  onCalificado,
}: {
  idSolicitud: number
  nombreServicio: string
  yaCompletado: boolean
  onClose: () => void
  onCalificado: (puntaje: number, idTecnico: number) => void
}) {
  const [tecnicos,   setTecnicos]   = useState<TecnicoInteresado[]>([])
  const [cargando,   setCargando]   = useState(true)
  const [idTecnico,  setIdTecnico]  = useState<number | null>(null)
  const [puntaje,    setPuntaje]    = useState(0)
  const [enviando,   setEnviando]   = useState(false)
  const [error,      setError]      = useState<string | null>(null)

  useEffect(() => {
    let cancelado = false
    obtenerTecnicosInteresados(idSolicitud).then(res => {
      if (cancelado) return
      if (res.success) {
        setTecnicos(res.tecnicos)
        if (res.tecnicos.length === 1) setIdTecnico(res.tecnicos[0].idTecnico)
      } else {
        setError(res.message)
      }
      setCargando(false)
    }).catch(() => {
      if (cancelado) return
      setError('No se pudo conectar con el servidor.')
      setCargando(false)
    })
    return () => { cancelado = true }
  }, [idSolicitud])

  async function handleSubmit() {
    if (puntaje === 0 || !idTecnico) return
    setEnviando(true)
    setError(null)
    const res = await calificarSolicitud(idSolicitud, idTecnico, puntaje)
    if (res.success) {
      onCalificado(puntaje, idTecnico)
    } else {
      setError(res.message ?? 'No se pudo enviar la calificación.')
      setEnviando(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm flex flex-col p-7 gap-5">

        <div className="flex items-center justify-between">
          <h3 className="font-black text-ink text-xl">Calificar técnico</h3>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-zinc-100 flex items-center justify-center text-ink-muted hover:bg-zinc-200 transition-colors text-base font-bold"
          >
            ✕
          </button>
        </div>

        <p className="text-sm text-ink-soft -mt-3">{nombreServicio}</p>

        {cargando && (
          <p className="text-sm text-ink-muted text-center py-6">Buscando técnico…</p>
        )}

        {!cargando && tecnicos.length === 0 && !error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 text-center">
            No hay ningún técnico asociado a esta solicitud, no se puede calificar.
          </p>
        )}

        {!cargando && tecnicos.length > 1 && (
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-ink-muted uppercase tracking-wide">¿A qué técnico calificás?</label>
            {tecnicos.map(t => (
              <button
                key={t.idTecnico}
                type="button"
                onClick={() => setIdTecnico(t.idTecnico)}
                className={`text-left px-4 py-2.5 rounded-2xl border text-sm font-semibold transition-all ${
                  idTecnico === t.idTecnico
                    ? 'border-ink bg-ink text-white'
                    : 'border-zinc-200 text-ink hover:bg-zinc-50'
                }`}
              >
                {t.nombres} {t.apellidos}
              </button>
            ))}
          </div>
        )}

        {!cargando && tecnicos.length > 0 && (
          <div className="flex flex-col items-center gap-3 py-1">
            <Estrellas valor={puntaje} onChange={idTecnico ? setPuntaje : undefined} tamano="lg" />
            <p className="text-xs text-ink-muted">
              {!idTecnico ? 'Elegí un técnico primero' : puntaje === 0 ? 'Toca una estrella para calificar' : `${puntaje} de 5 estrellas`}
            </p>
            {!yaCompletado && (
              <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-center">
                Al calificar, el servicio se marcará como completado.
              </p>
            )}
          </div>
        )}

        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 text-center">
            {error}
          </p>
        )}

        <button
          onClick={handleSubmit}
          disabled={puntaje === 0 || !idTecnico || enviando}
          className="w-full py-4 rounded-2xl bg-ink text-white font-black text-sm hover:bg-zinc-800 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
        >
          {enviando ? 'Enviando…' : 'Enviar calificación'}
        </button>
      </div>
    </div>
  )
}

// ── Modal contactar técnico que atendió ─────────────────────────────────────

function ModalContactarTecnico({
  idSolicitud,
  idTecnico,
  onClose,
}: {
  idSolicitud: number
  idTecnico: number
  onClose: () => void
}) {
  const [tecnico,  setTecnico]  = useState<TecnicoInteresado | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error,    setError]    = useState<string | null>(null)

  useEffect(() => {
    let cancelado = false
    obtenerTecnicosInteresados(idSolicitud).then(res => {
      if (cancelado) return
      if (res.success) {
        const encontrado = res.tecnicos.find(t => t.idTecnico === idTecnico) ?? null
        if (encontrado) setTecnico(encontrado)
        else setError('No se encontró la información del técnico.')
      } else {
        setError(res.message)
      }
      setCargando(false)
    }).catch(() => {
      if (cancelado) return
      setError('No se pudo conectar con el servidor.')
      setCargando(false)
    })
    return () => { cancelado = true }
  }, [idSolicitud, idTecnico])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm flex flex-col p-7 gap-5">

        <div className="flex items-center justify-between">
          <h3 className="font-black text-ink text-xl">Técnico que atendió</h3>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-zinc-100 flex items-center justify-center text-ink-muted hover:bg-zinc-200 transition-colors text-base font-bold"
          >
            ✕
          </button>
        </div>

        {cargando && (
          <p className="text-sm text-ink-muted text-center py-8">Cargando…</p>
        )}

        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 text-center">
            {error}
          </p>
        )}

        {!cargando && !error && tecnico && (
          <div className="flex flex-col gap-3">
            <div>
              <p className="text-xs font-bold text-ink-muted uppercase tracking-wide">Técnico</p>
              <p className="font-bold text-ink text-lg">{tecnico.nombres} {tecnico.apellidos}</p>
            </div>
            {tecnico.direccion && (
              <p className="text-sm">
                <span className="font-bold text-ink">Dirección: </span>
                <span className="text-ink-soft">{tecnico.direccion}</span>
              </p>
            )}
            {tecnico.correoElectronico && (
              <p className="text-sm">
                <span className="font-bold text-ink">Correo: </span>
                <span className="text-ink-soft">{tecnico.correoElectronico}</span>
              </p>
            )}
            {tecnico.nroCelular && (
              <p className="text-sm">
                <span className="font-bold text-ink">Celular: </span>
                <span className="text-ink-soft">{tecnico.nroCelular}</span>
              </p>
            )}
            <div className="flex gap-2 mt-2">
              {tecnico.nroCelular && (
                <a
                  href={`tel:${tecnico.nroCelular}`}
                  className="flex-1 py-3 rounded-2xl bg-ink text-white text-sm font-bold text-center hover:bg-zinc-800 transition-colors"
                >
                  Llamar
                </a>
              )}
              {tecnico.ubicacion && (
                <a
                  href={`https://maps.google.com/?q=${extraerCoordenadas(tecnico.ubicacion)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="flex-1 py-3 rounded-2xl border border-zinc-300 text-ink text-sm font-bold text-center hover:bg-zinc-50 transition-colors"
                >
                  Ver mapa
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ── Tarjeta de servicio ─────────────────────────────────────────────────────

function ServicioCard({ s, onAnular, onCalificado }: { s: Solicitud; onAnular: (id: number) => void; onCalificado: (id: number, puntaje: number, idTecnico: number) => void }) {
  const estadoNorm    = normalizarEstado(s.estado)
  const puntaje        = Number(s.puntaje) || 0
  const idTecnicoCalificado = s.idTecnicoCalificado ? Number(s.idTecnicoCalificado) : null
  const puedeAnular    = estadoNorm === 'pendiente'
  const puedeCalificar = estadoNorm !== 'cancelado' && puntaje === 0
  const puedeContactar = estadoNorm === 'completado' && !!idTecnicoCalificado
  const interesados = s.interesados ?? 0
  const fotoUrl     = s.foto
    ? `${import.meta.env.VITE_API_BASE_URL}/cliente/${s.foto}`
    : null
  const [fotoAmpliada,    setFotoAmpliada]    = useState(false)
  const [contactarAbierto, setContactarAbierto] = useState(false)
  const [detalleAbierto,  setDetalleAbierto]  = useState(false)
  const [calificarAbierto, setCalificarAbierto] = useState(false)

  return (
    <>
      {/* ── Visor de foto a pantalla completa ── */}
      {fotoAmpliada && fotoUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4"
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
            alt={s.nombreServicio}
            className="max-h-[90vh] max-w-[95vw] object-contain rounded-2xl shadow-2xl"
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}

    <div className="bg-white rounded-2xl border border-zinc-200 shadow-sm p-4 flex flex-col gap-3">

      {/* Cabecera: imagen + título + papelera */}
      <div className="flex items-start gap-3">
        <div
          className={`w-16 h-16 rounded-xl overflow-hidden bg-zinc-100 flex-shrink-0 ${fotoUrl ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
          onClick={() => fotoUrl && setFotoAmpliada(true)}
          title={fotoUrl ? 'Ver foto' : undefined}
        >
          {fotoUrl ? (
            <img src={fotoUrl} alt={s.nombreServicio} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-zinc-300">
              <IconWrench />
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-ink text-sm leading-tight">
              {s.nombreServicio || `Servicio #${s.idSolicitud}`}
            </h3>
            {puedeAnular && (
              <button
                onClick={() => onAnular(s.idSolicitud)}
                title="Anular"
                className="text-zinc-300 hover:text-red-400 transition-colors flex-shrink-0"
              >
                <IconTrash />
              </button>
            )}
          </div>

          {/* Interesados */}
          <p className={`text-xs font-bold mt-1 ${interesados > 0 ? 'text-accent' : 'text-ink-muted'}`}>
            Interesados: {interesados}
          </p>

          {/* Fecha */}
          <p className="text-[11px] text-ink-muted mt-0.5">
           Fecha de solicitud:{new Date(s.fechaRegistro).toLocaleDateString('es-BO')}
          </p>
        </div>
      </div>

      {/* Badge */}
      <EstadoBadge estado={s.estado} />

      {/* Campos */}
      <div className="flex flex-col gap-1 text-xs">
        <p className="text-ink-soft">
          <span className="font-semibold text-ink-muted">Categoría: </span>
          <span className="text-accent font-semibold">{s.nombreServicio || '—'}</span>
        </p>
        <p className="text-ink-soft">
          <span className="font-semibold text-ink-muted">Técnicos o Tiendas disponibles: </span>
          {s.tecnicosDisponibles}
        </p>
        {s.ubicacion && (
          <p className="text-ink-soft">
            <span className="font-semibold text-ink-muted">Ubicación: </span>
            {extraerCoordenadas(s.ubicacion)}
          </p>
        )}
        {estadoNorm !== 'cancelado' && (
          <p className="text-ink-soft flex items-center gap-2">
            {puedeCalificar ? (
              <button
                onClick={() => setCalificarAbierto(true)}
                className="font-semibold text-accent underline underline-offset-2 hover:opacity-70 transition-opacity"
              >
                Calificar
              </button>
            ) : (
              <>
                <span className="font-semibold text-ink-muted">Puntaje: </span>
                <Estrellas valor={puntaje} />
              </>
            )}
          </p>
        )}
      </div>

      {/* Descripción */}
      <p className="text-[11px] text-ink-muted leading-relaxed border-t border-zinc-100 pt-2 line-clamp-2">
        <span className="font-semibold text-ink-muted">Descripción del Bien o Servicio: </span>
        {s.descripcionTrabajo}
      </p>

      {/* Botones */}
      <div className="flex gap-2 mt-auto pt-1">
        <button
          onClick={() => setDetalleAbierto(true)}
          className="
          flex-1 py-2 rounded-xl
          bg-ink text-white text-xs font-bold
          hover:bg-zinc-800 active:scale-[0.97]
          transition-all duration-150
        ">
          Ver interesados
        </button>
        {puedeAnular ? (
          <button
            onClick={() => onAnular(s.idSolicitud)}
            className="
              flex-1 py-2 rounded-xl
              border border-zinc-300 text-ink text-xs font-bold
              hover:bg-zinc-50 active:scale-[0.97]
              transition-all duration-150
            "
          >
            Anular
          </button>
        ) : (
          <button
            onClick={() => puedeContactar && setContactarAbierto(true)}
            disabled={!puedeContactar}
            className="
            flex-1 py-2 rounded-xl
            border border-zinc-300 text-ink text-xs font-bold
            hover:bg-zinc-50 active:scale-[0.97]
            disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100
            transition-all duration-150
          ">
            Contactar
          </button>
        )}
      </div>
    </div>

    {detalleAbierto && (
      <ModalTecnicosInteresados
        idSolicitud={s.idSolicitud}
        nombreServicio={s.nombreServicio}
        onClose={() => setDetalleAbierto(false)}
      />
    )}

    {calificarAbierto && (
      <ModalCalificar
        idSolicitud={s.idSolicitud}
        nombreServicio={s.nombreServicio}
        yaCompletado={estadoNorm === 'completado'}
        onClose={() => setCalificarAbierto(false)}
        onCalificado={(puntaje, idTecnico) => { setCalificarAbierto(false); onCalificado(s.idSolicitud, puntaje, idTecnico) }}
      />
    )}

    {contactarAbierto && idTecnicoCalificado && (
      <ModalContactarTecnico
        idSolicitud={s.idSolicitud}
        idTecnico={idTecnicoCalificado}
        onClose={() => setContactarAbierto(false)}
      />
    )}
    </>
  )
}

// ── Modal nueva solicitud ───────────────────────────────────────────────────

function ModalNuevoServicio({
  idCliente,
  onClose,
  onCreado,
}: {
  idCliente: number
  onClose: () => void
  onCreado: () => void
}) {
  const [servicios,   setServicios]   = useState<ServicioTecnico[]>([])
  const [idServicio,  setIdServicio]  = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [foto,        setFoto]        = useState<File | null>(null)
  const [preview,     setPreview]     = useState<string | null>(null)
  const [ubicacion,   setUbicacion]   = useState<string | null>(null)
  const [geoLoading,  setGeoLoading]  = useState(true)   // inicia cargando
  const [geoEsGPS,    setGeoEsGPS]    = useState<boolean | null>(null)  // null = cargando
  const [enviando,    setEnviando]    = useState(false)
  const [enviado,     setEnviado]     = useState(false)
  const [error,       setError]       = useState<string | null>(null)
  const inputFotoRef = useRef<HTMLInputElement>(null)

  // Carga servicios + detecta GPS al abrir el modal
  useEffect(() => {
    listarServicios().then(res => {
      if (res.success) setServicios(res.servicios)
    }).catch(() => {})

    function usarDefault() {
      setUbicacion('-17.3895,-66.1568')
      setGeoEsGPS(false)
      setGeoLoading(false)
    }

    if (!navigator.geolocation) {
      usarDefault()
      return
    }
    navigator.geolocation.getCurrentPosition(
      pos => {
        setUbicacion(`${pos.coords.latitude},${pos.coords.longitude}`)
        setGeoEsGPS(true)
        setGeoLoading(false)
      },
      usarDefault,
      { timeout: 6000, maximumAge: 60000 },
    )
  }, [])

  function reintentarGPS() {
    if (!navigator.geolocation) return
    setGeoLoading(true)
    setGeoEsGPS(null)
    navigator.geolocation.getCurrentPosition(
      pos => {
        setUbicacion(`${pos.coords.latitude},${pos.coords.longitude}`)
        setGeoEsGPS(true)
        setGeoLoading(false)
      },
      () => setGeoLoading(false),
      { timeout: 8000 },
    )
  }

  function handleFoto(e: { target: HTMLInputElement }) {
    const file = e.target.files?.[0]
    if (!file) return
    if (preview) URL.revokeObjectURL(preview)
    setFoto(file)
    setPreview(URL.createObjectURL(file))
  }

  async function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault()
    if (!idServicio || !descripcion.trim()) return
    setEnviando(true)
    setError(null)

    const fd = new FormData()
    fd.append('idCliente',        String(idCliente))
    fd.append('idServicio',       idServicio)
    fd.append('descripcionTrabajo', descripcion)
    if (foto)     fd.append('foto',      foto)
    if (ubicacion) fd.append('ubicacion', ubicacion)

    const res = await crearSolicitud(fd)
    if (res.success) {
      setEnviado(true)
      onCreado()
    } else {
      setError(res.message ?? 'No se pudo enviar la solicitud.')
      setEnviando(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg flex flex-col max-h-[92vh] overflow-y-auto">

        {enviado ? (
          /* ── Estado éxito ── */
          <div className="flex flex-col items-center gap-4 py-14 px-8 text-center">
            <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-10 h-10 fill-current text-emerald-500">
                <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
              </svg>
            </div>
            <h3 className="font-black text-ink text-2xl">¡Solicitud enviada!</h3>
            <p className="text-sm text-ink-muted leading-relaxed max-w-xs">
              Tu solicitud fue registrada. Los técnicos disponibles podrán verla y contactarte.
            </p>
            <button
              onClick={onClose}
              className="w-full py-4 rounded-2xl bg-ink text-white font-black text-sm hover:bg-zinc-800 transition-colors mt-2"
            >
              Entendido
            </button>
          </div>
        ) : (
          <>
            {/* ── Encabezado ── */}
            <div className="flex items-center justify-between px-7 pt-7 pb-1">
              <h3 className="font-black text-ink text-xl">Nuevo Servicio</h3>
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-zinc-100 flex items-center justify-center text-ink-muted hover:bg-zinc-200 transition-colors text-base font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5 px-7 pt-5 pb-7">

              {/* Tipo de servicio */}
              <div>
                <label className="block text-sm font-semibold text-ink mb-2">Tipo de servicio:</label>
                <div className="relative">
                  <select
                    value={idServicio}
                    onChange={e => setIdServicio(e.target.value)}
                    className="w-full px-4 py-3.5 pr-10 rounded-2xl border border-zinc-200 bg-white text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent transition-all appearance-none cursor-pointer"
                  >
                    <option value="">Seleccionar tipo de servicio</option>
                    {servicios.map(s => (
                      <option key={s.idServicio} value={s.idServicio}>{s.nombreServicio}</option>
                    ))}
                  </select>
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current text-ink-muted absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                    <path d="M7 10l5 5 5-5z"/>
                  </svg>
                </div>
              </div>

              {/* Descripción */}
              <div>
                <label className="block text-sm font-semibold text-ink mb-2">Descripción del trabajo requerido:</label>
                <textarea
                  rows={3}
                  placeholder="Describe el trabajo"
                  value={descripcion}
                  onChange={e => setDescripcion(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-zinc-200 bg-zinc-50 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent resize-none transition-all"
                />
              </div>

              {/* Foto */}
              <div>
                <input
                  ref={inputFotoRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFoto}
                />
                <button
                  type="button"
                  onClick={() => inputFotoRef.current?.click()}
                  className="block w-2/3 mx-auto aspect-square rounded-2xl border-2 border-dashed border-zinc-300 bg-zinc-50 hover:bg-zinc-100 transition-colors overflow-hidden"
                >
                  {preview ? (
                    <img src={preview} alt="preview" className="w-full h-full object-contain" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-ink-muted">
                      <svg viewBox="0 0 24 24" className="w-10 h-10 fill-current opacity-40">
                        <path d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z"/>
                        <path d="M9 3 7.17 5H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.17L15 3H9zm3 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10z"/>
                      </svg>
                      <span className="text-sm font-medium">Toca para agregar foto</span>
                    </div>
                  )}
                </button>
              </div>

              {/* Ubicación */}
              <div className={`flex items-center gap-3 px-4 py-2.5 rounded-2xl border text-sm font-semibold transition-all ${
                geoLoading        ? 'border-zinc-200 text-ink-muted bg-zinc-50' :
                geoEsGPS          ? 'border-emerald-400 text-emerald-600 bg-emerald-50' :
                                    'border-amber-300 text-amber-700 bg-amber-50'
              }`}>
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current flex-shrink-0">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/>
                </svg>
                <span className="flex-1">
                  {geoLoading  ? 'Detectando ubicación…' :
                   geoEsGPS    ? 'Ubicación GPS obtenida ✓' :
                                 'Ubicación aprox. (Cochabamba)'}
                </span>
                {!geoLoading && !geoEsGPS && navigator.geolocation && (
                  <button
                    type="button"
                    onClick={reintentarGPS}
                    className="text-xs underline underline-offset-2 hover:text-amber-900 transition-colors"
                  >
                    Usar GPS
                  </button>
                )}
              </div>

              {error && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 text-center">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={!idServicio || !descripcion.trim() || geoLoading || enviando}
                className="w-full py-4 rounded-2xl bg-ink text-white font-black text-sm hover:bg-zinc-800 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                {enviando ? 'Enviando…' : 'Enviar solicitud de servicio técnico'}
              </button>

            </form>
          </>
        )}
      </div>
    </div>
  )
}

// ── Vista: Servicios ────────────────────────────────────────────────────────

type VistaServiciosProps = {
  solicitudes: Solicitud[]
  cargando: boolean
  error: string | null
  onRecargar: () => void
  onAnular: (id: number) => void
  onCalificado: (id: number, puntaje: number, idTecnico: number) => void
  onNuevoServicio: () => void
}

function VistaServicios({ solicitudes, cargando, error, onRecargar, onAnular, onCalificado, onNuevoServicio }: VistaServiciosProps) {

  return (
    <div className="flex flex-col gap-6">
      {/* Título + acciones */}
      <div className="flex flex-col items-center gap-4">
        <h1 className="text-3xl font-black text-ink">Bienes o Servicios Solicitados</h1>
        <button
          onClick={onNuevoServicio}
          className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink text-white text-sm font-bold hover:bg-zinc-800 active:scale-[0.97] transition-all shadow-sm"
        >
          <IconPlus />
          Nuevo
        </button>
      </div>

      {/* Estados de carga / error / vacío */}
      {cargando && (
        <div className="py-16 flex flex-col items-center gap-3 text-center">
          <div className="w-8 h-8 rounded-full border-4 border-ink/20 border-t-ink animate-spin" />
          <p className="text-sm text-ink-muted">Cargando solicitudes…</p>
        </div>
      )}

      {!cargando && error && (
        <div className="py-10 flex flex-col items-center gap-3 text-center">
          <span className="text-4xl">⚠️</span>
          <p className="font-semibold text-red-600">{error}</p>
          <button
            onClick={onRecargar}
            className="px-4 py-2 rounded-xl bg-ink text-white text-xs font-bold hover:bg-zinc-800 transition-colors"
          >
            Reintentar
          </button>
        </div>
      )}

      {!cargando && !error && solicitudes.length === 0 && (
        <div className="py-16 flex flex-col items-center gap-3 text-center">
          <span className="text-4xl">🔧</span>
          <p className="font-semibold text-ink-soft">
            Aún no tienes solicitudes
          </p>
        </div>
      )}

      {!cargando && !error && solicitudes.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
          {solicitudes.map(s => (
            <ServicioCard key={s.idSolicitud} s={s} onAnular={onAnular} onCalificado={onCalificado} />
          ))}
        </div>
      )}
    </div>
  )
}


// ── Página principal ────────────────────────────────────────────────────────

function ClienteDashboardPage() {
  const navigate = useNavigate()
  const user     = getUser()
  const idCliente = user?.idUsuario ?? 0

  const [modal,         setModal]        = useState(false)
  const [perfilAbierto, setPerfilAbierto] = useState(false)
  const perfilRef = useRef<HTMLDivElement>(null)

  // ── Estado global de solicitudes ────────────────────────────────
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([])
  const [cargando,    setCargando]    = useState(true)
  const [errorFetch,  setErrorFetch]  = useState<string | null>(null)
  const [recargar,    setRecargar]    = useState(0)

  useEffect(() => {
    if (!idCliente) return
    let cancelado = false
    Promise.all([
      listarSolicitudes(idCliente),
      obtenerTecnicosAceptaron(idCliente),
      contarTecnicosPorServicio(),
    ]).then(([solRes, aceptRes, disponiblesRes]) => {
      if (cancelado) return
      if (solRes.success) {
        const mapa = aceptRes.success ? aceptRes.mapa : {}
        const mapaDisponibles = disponiblesRes.success ? disponiblesRes.mapa : {}
        const enriquecidas = solRes.solicitudes
          .filter(s => {
            const e = (s.estado ?? '').toLowerCase().trim()
            return e !== 'anulado' && e !== 'cancelado' && e !== 'eliminado'
          })
          .map(s => ({
            ...s,
            interesados: mapa[String(s.idSolicitud)] ?? 0,
            tecnicosDisponibles: mapaDisponibles[String(s.idServicio)] ?? 0,
          }))
        setSolicitudes(enriquecidas)
      } else {
        setErrorFetch(solRes.message)
      }
      setCargando(false)
    }).catch(() => {
      if (cancelado) return
      setErrorFetch('No se pudo conectar con el servidor.')
      setCargando(false)
    })
    return () => { cancelado = true }
  }, [idCliente, recargar])

  // ── Click fuera del dropdown de perfil ──────────────────────────
  useEffect(() => {
    function onClickFuera(e: MouseEvent) {
      if (perfilRef.current && !perfilRef.current.contains(e.target as Node)) {
        setPerfilAbierto(false)
      }
    }
    if (perfilAbierto) document.addEventListener('mousedown', onClickFuera)
    return () => document.removeEventListener('mousedown', onClickFuera)
  }, [perfilAbierto])

  function handleLogout() {
    clearSession()
    navigate('/')
  }

  async function handleIrTecnico() {
    const esTecnico = await esUsuarioTecnico(idCliente)
    navigate(esTecnico ? '/tecnico' : '/registro-tecnico')
  }

  async function handleAnular(id: number) {
    const res = await anularSolicitud(id)
    if (res.success) {
      setSolicitudes(prev => prev.filter(s => s.idSolicitud !== id))
    } else {
      alert(res.message ?? 'No se pudo anular la solicitud.')
    }
  }

  function handleCalificado(id: number, puntaje: number, idTecnico: number) {
    setSolicitudes(prev => prev.map(s => s.idSolicitud === id ? { ...s, puntaje, idTecnicoCalificado: idTecnico, estado: 'Completado' } : s))
  }

  const nombre = user?.nombres ?? 'Cliente'

  const perfilDropdown = (
    <div ref={perfilRef} className="relative">
      <button
        onClick={() => setPerfilAbierto(p => !p)}
        className="w-9 h-9 rounded-full bg-ink flex items-center justify-center shadow-sm hover:opacity-80 transition-opacity"
      >
        <span className="font-black text-brand text-sm leading-none">
          {nombre.charAt(0).toUpperCase()}
        </span>
      </button>

      {perfilAbierto && (
        <div className="absolute right-0 top-12 w-72 bg-white rounded-2xl shadow-2xl border border-zinc-100 overflow-hidden z-50">
          {/* Cabecera del perfil */}
          <div className="flex flex-col items-center gap-2 px-6 pt-6 pb-5 bg-zinc-50 border-b border-zinc-100">
            <div className="w-16 h-16 rounded-full bg-brand flex items-center justify-center shadow-md ring-4 ring-brand/20">
              <span className="font-black text-ink text-2xl leading-none">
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
              onClick={() => setPerfilAbierto(false)}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-ink-soft hover:bg-zinc-50 hover:text-ink transition-colors"
            >
              <IconUser />
              Ver perfil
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

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'radial-gradient(ellipse at 65% 35%, #FDE68A 0%, #FBBF24 40%, #F59E0B 100%)' }}>

      {/* ── Navbar ─────────────────────────────────────────────────── */}
      <Navbar
        className="px-8 py-3 bg-white/70 backdrop-blur-sm border-b border-white/40 sticky top-0 z-30"
        tabs={[]}
        rightSlot={
          <>
            <button
              onClick={handleIrTecnico}
              className="hidden sm:flex items-center gap-1.5 px-3.5 h-9 rounded-full bg-black/10 hover:bg-black/20 text-ink text-xs font-bold transition-colors"
            >
              👷 Tengo una tienda/Tengo un taller
            </button>
            <button className="w-9 h-9 rounded-full bg-black/10 hover:bg-black/20 flex items-center justify-center text-ink transition-colors">
              <IconSearch />
            </button>
            <button className="relative w-9 h-9 rounded-full bg-black/10 hover:bg-black/20 flex items-center justify-center text-ink transition-colors">
              <IconBell />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 border-2 border-white" />
            </button>
            {perfilDropdown}
          </>
        }
      />

      {/* ── Contenido ──────────────────────────────────────────────── */}
      <main className="flex-1 px-8 py-8 overflow-y-auto">
        <VistaServicios
          solicitudes={solicitudes}
          cargando={cargando}
          error={errorFetch}
          onRecargar={() => { setCargando(true); setErrorFetch(null); setRecargar(n => n + 1) }}
          onAnular={handleAnular}
          onCalificado={handleCalificado}
          onNuevoServicio={() => setModal(true)}
        />
      </main>

      {/* Modal nuevo servicio */}
      {modal && (
        <ModalNuevoServicio
          idCliente={idCliente}
          onClose={() => setModal(false)}
          onCreado={() => { setModal(false); setRecargar(n => n + 1) }}
        />
      )}
    </div>
  )
}

export default ClienteDashboardPage
