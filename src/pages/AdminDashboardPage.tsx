import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { clearSession, getUser } from '../services/authService'
import Navbar from '../components/Navbar'
import StatCard from '../components/StatCard'
import EstadoPill from '../components/EstadoPill'
import PerfilDropdown from '../components/PerfilDropdown'
import {
  obtenerEstadisticas,
  listarUsuariosAdmin,
  listarTecnicosAdmin,
  listarSolicitudesAdmin,
  actualizarEstadoUsuario,
  listarTecnicosPorServicio,
  actualizarEstadoSolicitudAdmin,
  type EstadisticasAdmin,
  type UsuarioAdmin,
  type TecnicoAdmin,
  type SolicitudAdmin,
  type TecnicoDeServicio,
  type EstadoSolicitudAdmin,
} from '../services/adminService'

const BG = 'radial-gradient(ellipse at 65% 35%, #FDE68A 0%, #FBBF24 40%, #F59E0B 100%)'

// ── Íconos ───────────────────────────────────────────────────────────────────

function IconBell() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
    </svg>
  )
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function formatearFecha(fecha: string): string {
  const d = new Date(fecha)
  return isNaN(d.getTime()) ? '—' : d.toLocaleDateString('es-BO', { day: '2-digit', month: 'short', year: 'numeric' })
}

function pillEstadoUsuario(estado: string) {
  const e = estado.toUpperCase()
  if (e === 'ACTIVO')     return <EstadoPill label="Activo"     tono="verde" />
  if (e === 'REGISTRADO') return <EstadoPill label="Registrado" tono="azul"  />
  return <EstadoPill label="Inactivo" tono="gris" />
}

type EstadoSolicitudNorm = 'pendiente' | 'en_proceso' | 'completado' | 'cancelado'
type FiltroEstadoSolicitud = 'todos' | 'todos_menos_cancelados' | EstadoSolicitudNorm

function normalizarEstadoSolicitud(estado: string | null): EstadoSolicitudNorm {
  const e = (estado ?? '').toLowerCase().trim()
  if (e === 'en proceso' || e === 'en-proceso') return 'en_proceso'
  if (e === 'completado') return 'completado'
  if (e === 'cancelado' || e === 'anulado' || e === 'eliminado') return 'cancelado'
  return 'pendiente'
}

const CLAVE_STAT_SOLICITUD: Record<EstadoSolicitudNorm, keyof EstadisticasAdmin> = {
  pendiente:  'solicitudesPendientes',
  en_proceso: 'solicitudesEnProceso',
  completado: 'solicitudesCompletadas',
  cancelado:  'solicitudesCanceladas',
}

function ajustarStatsSolicitud(
  stats: EstadisticasAdmin | null,
  anterior: EstadoSolicitudNorm,
  nuevo: EstadoSolicitudNorm,
): EstadisticasAdmin | null {
  if (!stats || anterior === nuevo) return stats
  const claveAnterior = CLAVE_STAT_SOLICITUD[anterior]
  const claveNueva    = CLAVE_STAT_SOLICITUD[nuevo]
  return {
    ...stats,
    [claveAnterior]: Math.max(0, stats[claveAnterior] - 1),
    [claveNueva]:    stats[claveNueva] + 1,
  }
}

function pillEstadoSolicitud(estado: string | null) {
  const n = normalizarEstadoSolicitud(estado)
  if (n === 'en_proceso') return <EstadoPill label="En Proceso" tono="azul"  />
  if (n === 'completado') return <EstadoPill label="Completado" tono="verde" />
  if (n === 'cancelado')  return <EstadoPill label="Cancelado" tono="rojo" />
  return <EstadoPill label="Pendiente" tono="ambar" />
}

// ── Tabla genérica de estado de carga/error/vacío ───────────────────────────

function EstadoTabla({ cargando, error, vacio, mensajeVacio }: { cargando: boolean; error: string | null; vacio: boolean; mensajeVacio: string }) {
  if (cargando) {
    return (
      <div className="py-14 flex flex-col items-center gap-3">
        <div className="w-8 h-8 rounded-full border-4 border-ink/20 border-t-ink animate-spin" />
        <p className="text-sm text-ink-muted">Cargando…</p>
      </div>
    )
  }
  if (error) {
    return (
      <div className="py-14 flex flex-col items-center gap-2 text-center">
        <span className="text-3xl">⚠️</span>
        <p className="text-sm font-semibold text-red-600">{error}</p>
      </div>
    )
  }
  if (vacio) {
    return (
      <div className="py-14 flex flex-col items-center gap-2 text-center">
        <span className="text-3xl">🗂️</span>
        <p className="text-sm font-semibold text-ink-soft">{mensajeVacio}</p>
      </div>
    )
  }
  return null
}

// ── Paginación genérica ──────────────────────────────────────────────────────

function Paginacion({ pagina, totalPaginas, total, pageSize, onCambiar }: {
  pagina: number
  totalPaginas: number
  total: number
  pageSize: number
  onCambiar: (p: number) => void
}) {
  if (totalPaginas <= 1) return null
  const desde = (pagina - 1) * pageSize + 1
  const hasta = Math.min(pagina * pageSize, total)
  return (
    <div className="flex items-center justify-between px-5 py-3 border-t border-zinc-100">
      <p className="text-xs text-ink-muted">Mostrando {desde}–{hasta} de {total}</p>
      <div className="flex items-center gap-2">
        <button
          onClick={() => onCambiar(pagina - 1)}
          disabled={pagina <= 1}
          className="px-3 py-1.5 rounded-full text-xs font-bold border border-zinc-200 text-ink hover:bg-zinc-50 disabled:opacity-40 transition-colors"
        >
          Anterior
        </button>
        <span className="text-xs font-bold text-ink-muted px-1 whitespace-nowrap">{pagina} / {totalPaginas}</span>
        <button
          onClick={() => onCambiar(pagina + 1)}
          disabled={pagina >= totalPaginas}
          className="px-3 py-1.5 rounded-full text-xs font-bold border border-zinc-200 text-ink hover:bg-zinc-50 disabled:opacity-40 transition-colors"
        >
          Siguiente
        </button>
      </div>
    </div>
  )
}

// ── Vista: Usuarios ──────────────────────────────────────────────────────────

function VistaUsuarios() {
  const [usuarios,  setUsuarios]  = useState<UsuarioAdmin[]>([])
  const [cargando,  setCargando]  = useState(true)
  const [error,     setError]     = useState<string | null>(null)
  const [aplicando, setAplicando] = useState<Set<number>>(new Set())

  useEffect(() => {
    let cancelado = false
    listarUsuariosAdmin().then(res => {
      if (cancelado) return
      if (res.success) setUsuarios(res.usuarios)
      else setError(res.message)
      setCargando(false)
    }).catch(() => {
      if (cancelado) return
      setError('No se pudo conectar con el servidor.')
      setCargando(false)
    })
    return () => { cancelado = true }
  }, [])

  async function handleToggleEstado(u: UsuarioAdmin) {
    const nuevoEstado = u.estado === 'INACTIVO' ? 'ACTIVO' : 'INACTIVO'
    setAplicando(prev => new Set(prev).add(u.idUsuario))
    setUsuarios(prev => prev.map(x => x.idUsuario === u.idUsuario ? { ...x, estado: nuevoEstado } : x))

    const res = await actualizarEstadoUsuario(u.idUsuario, nuevoEstado)
    if (!res.success) {
      alert(res.message ?? 'No se pudo actualizar el estado.')
      setUsuarios(prev => prev.map(x => x.idUsuario === u.idUsuario ? { ...x, estado: u.estado } : x))
    }
    setAplicando(prev => { const s = new Set(prev); s.delete(u.idUsuario); return s })
  }

  const hayEstado = cargando || error || usuarios.length === 0

  return (
    <div className="bg-white rounded-3xl shadow-sm ring-1 ring-black/5 overflow-hidden">
      {hayEstado ? (
        <EstadoTabla cargando={cargando} error={error} vacio={usuarios.length === 0} mensajeVacio="Aún no hay usuarios registrados" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-100 text-left">
                <th className="px-5 py-3 font-bold text-ink-muted text-xs uppercase tracking-wide">Nombre</th>
                <th className="px-5 py-3 font-bold text-ink-muted text-xs uppercase tracking-wide">Correo</th>
                <th className="px-5 py-3 font-bold text-ink-muted text-xs uppercase tracking-wide">Celular</th>
                <th className="px-5 py-3 font-bold text-ink-muted text-xs uppercase tracking-wide">Rol</th>
                <th className="px-5 py-3 font-bold text-ink-muted text-xs uppercase tracking-wide">Estado</th>
                <th className="px-5 py-3 font-bold text-ink-muted text-xs uppercase tracking-wide">Registro</th>
                <th className="px-5 py-3 font-bold text-ink-muted text-xs uppercase tracking-wide text-right">Acción</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map(u => (
                <tr key={u.idUsuario} className="border-b border-zinc-50 last:border-0 hover:bg-zinc-50/60 transition-colors">
                  <td className="px-5 py-3 font-semibold text-ink whitespace-nowrap">{u.nombres} {u.apellidos}</td>
                  <td className="px-5 py-3 text-ink-soft">{u.correoElectronico}</td>
                  <td className="px-5 py-3 text-ink-soft whitespace-nowrap">{u.nroCelular || '—'}</td>
                  <td className="px-5 py-3">
                    <EstadoPill label={u.esTecnico ? 'Técnico' : 'Cliente'} tono={u.esTecnico ? 'azul' : 'gris'} />
                  </td>
                  <td className="px-5 py-3">{pillEstadoUsuario(u.estado)}</td>
                  <td className="px-5 py-3 text-ink-muted whitespace-nowrap">{formatearFecha(u.fechaRegistro)}</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => handleToggleEstado(u)}
                      disabled={aplicando.has(u.idUsuario)}
                      className="px-3 py-1.5 rounded-full text-xs font-bold border border-zinc-200 text-ink hover:bg-zinc-50 disabled:opacity-40 transition-colors whitespace-nowrap"
                    >
                      {u.estado === 'INACTIVO' ? 'Activar' : 'Desactivar'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// ── Vista: Técnicos ──────────────────────────────────────────────────────────

function VistaTecnicos() {
  const [tecnicos, setTecnicos] = useState<TecnicoAdmin[]>([])
  const [cargando, setCargando] = useState(true)
  const [error,    setError]    = useState<string | null>(null)

  useEffect(() => {
    let cancelado = false
    listarTecnicosAdmin().then(res => {
      if (cancelado) return
      if (res.success) setTecnicos(res.tecnicos)
      else setError(res.message)
      setCargando(false)
    }).catch(() => {
      if (cancelado) return
      setError('No se pudo conectar con el servidor.')
      setCargando(false)
    })
    return () => { cancelado = true }
  }, [])

  const hayEstado = cargando || error || tecnicos.length === 0

  return (
    <div className="bg-white rounded-3xl shadow-sm ring-1 ring-black/5 overflow-hidden">
      {hayEstado ? (
        <EstadoTabla cargando={cargando} error={error} vacio={tecnicos.length === 0} mensajeVacio="Aún no hay técnicos registrados" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-100 text-left">
                <th className="px-5 py-3 font-bold text-ink-muted text-xs uppercase tracking-wide">Nombre</th>
                <th className="px-5 py-3 font-bold text-ink-muted text-xs uppercase tracking-wide">Correo</th>
                <th className="px-5 py-3 font-bold text-ink-muted text-xs uppercase tracking-wide">Dirección</th>
                <th className="px-5 py-3 font-bold text-ink-muted text-xs uppercase tracking-wide">Nro. Registro</th>
                <th className="px-5 py-3 font-bold text-ink-muted text-xs uppercase tracking-wide">Servicios activos</th>
                <th className="px-5 py-3 font-bold text-ink-muted text-xs uppercase tracking-wide">Estado</th>
                <th className="px-5 py-3 font-bold text-ink-muted text-xs uppercase tracking-wide">Registro</th>
              </tr>
            </thead>
            <tbody>
              {tecnicos.map(t => (
                <tr key={t.idTecnico} className="border-b border-zinc-50 last:border-0 hover:bg-zinc-50/60 transition-colors">
                  <td className="px-5 py-3 font-semibold text-ink whitespace-nowrap">{t.nombres} {t.apellidos}</td>
                  <td className="px-5 py-3 text-ink-soft">{t.correoElectronico}</td>
                  <td className="px-5 py-3 text-ink-soft">{t.direccion || '—'}</td>
                  <td className="px-5 py-3 text-ink-soft whitespace-nowrap">{t.nroRegistro || '—'}</td>
                  <td className="px-5 py-3">
                    <EstadoPill label={String(t.serviciosActivos)} tono={t.serviciosActivos > 0 ? 'verde' : 'gris'} />
                  </td>
                  <td className="px-5 py-3">{pillEstadoUsuario(t.estado)}</td>
                  <td className="px-5 py-3 text-ink-muted whitespace-nowrap">{formatearFecha(t.fechaRegistro)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// ── Drawer técnicos por rubro ───────────────────────────────────────────────

function TecnicosPorServicioDrawer({
  idServicio,
  nombreServicio,
  onClose,
}: {
  idServicio:     number
  nombreServicio: string
  onClose:        () => void
}) {
  const [tecnicos, setTecnicos] = useState<TecnicoDeServicio[]>([])
  const [cargando, setCargando] = useState(true)
  const [error,    setError]    = useState<string | null>(null)

  useEffect(() => {
    let cancelado = false
    listarTecnicosPorServicio(idServicio).then(res => {
      if (cancelado) return
      if (res.success) setTecnicos(res.tecnicos)
      else setError(res.message)
      setCargando(false)
    }).catch(() => {
      if (cancelado) return
      setError('No se pudo conectar con el servidor.')
      setCargando(false)
    })
    return () => { cancelado = true }
  }, [idServicio])

  const vacio = !cargando && !error && tecnicos.length === 0

  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed top-0 right-0 bottom-0 z-50 w-full sm:w-[420px] bg-white shadow-2xl flex flex-col animate-[slideInRight_0.25s_ease-out]">

        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-zinc-100 flex-shrink-0">
          <div>
            <p className="text-xs font-bold text-ink-muted uppercase tracking-wide mb-0.5">Rubro</p>
            <h3 className="font-black text-ink text-lg leading-tight">Técnicos disponibles</h3>
            <p className="text-xs text-ink-muted mt-0.5">{nombreServicio}</p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-zinc-100 flex items-center justify-center text-ink-muted hover:bg-zinc-200 transition-colors font-bold flex-shrink-0"
          >
            ✕
          </button>
        </div>

        {!cargando && !error && (
          <div className="px-6 py-3 bg-zinc-50 border-b border-zinc-100 flex-shrink-0">
            <p className="text-xs text-ink-muted">
              <span className="font-bold text-ink text-sm">{tecnicos.length}</span>
              {' '}técnico{tecnicos.length !== 1 ? 's' : ''} activo{tecnicos.length !== 1 ? 's' : ''} en este rubro
            </p>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-3">
          <EstadoTabla cargando={cargando} error={error} vacio={vacio} mensajeVacio="Ningún técnico ofrece este rubro todavía" />

          {!cargando && !error && tecnicos.map(t => (
            <div key={t.idTecnico} className="bg-white rounded-2xl border border-zinc-200 p-4 flex flex-col gap-2 shadow-sm">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-bold text-ink-muted uppercase tracking-wide">Técnico</p>
                  <p className="font-bold text-ink">{t.nombres} {t.apellidos}</p>
                </div>
                {t.nroCelular && (
                  <a href={`tel:${t.nroCelular}`}
                    className="w-9 h-9 rounded-full bg-zinc-100 hover:bg-emerald-100 hover:text-emerald-600 flex items-center justify-center transition-colors text-ink-soft flex-shrink-0"
                    title="Llamar">
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                      <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"/>
                    </svg>
                  </a>
                )}
              </div>
              {t.direccion && (
                <p className="text-sm">
                  <span className="font-bold text-ink">Dirección: </span>
                  <span className="text-ink-soft">{t.direccion}</span>
                </p>
              )}
              {t.correoElectronico && (
                <p className="text-sm">
                  <span className="font-bold text-ink">Correo: </span>
                  <span className="text-ink-soft">{t.correoElectronico}</span>
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

// ── Vista: Solicitudes ───────────────────────────────────────────────────────

const SOLICITUDES_POR_PAGINA = 10

function VistaSolicitudes({ onCambioEstado }: {
  onCambioEstado?: (anterior: EstadoSolicitudNorm, nuevo: EstadoSolicitudNorm) => void
}) {
  const [solicitudes, setSolicitudes] = useState<SolicitudAdmin[]>([])
  const [cargando,    setCargando]    = useState(true)
  const [error,       setError]       = useState<string | null>(null)
  const [drawer,      setDrawer]      = useState<{ idServicio: number; nombreServicio: string } | null>(null)
  const [aplicando,   setAplicando]   = useState<Set<number>>(new Set())

  const [filtroEstado, setFiltroEstado] = useState<FiltroEstadoSolicitud>('todos')
  const [fechaDesde,   setFechaDesde]   = useState('')
  const [fechaHasta,   setFechaHasta]   = useState('')
  const [orden,        setOrden]        = useState<'desc' | 'asc'>('desc')
  const [pagina,       setPagina]       = useState(1)

  useEffect(() => {
    let cancelado = false
    listarSolicitudesAdmin().then(res => {
      if (cancelado) return
      if (res.success) setSolicitudes(res.solicitudes)
      else setError(res.message)
      setCargando(false)
    }).catch(() => {
      if (cancelado) return
      setError('No se pudo conectar con el servidor.')
      setCargando(false)
    })
    return () => { cancelado = true }
  }, [])

  function handleFiltroEstado(v: FiltroEstadoSolicitud) {
    setFiltroEstado(v)
    setPagina(1)
  }
  function handleFechaDesde(v: string) {
    setFechaDesde(v)
    setPagina(1)
  }
  function handleFechaHasta(v: string) {
    setFechaHasta(v)
    setPagina(1)
  }
  function handleLimpiarFiltros() {
    setFiltroEstado('todos')
    setFechaDesde('')
    setFechaHasta('')
    setPagina(1)
  }

  const ESTADO_DB: Record<EstadoSolicitudAdmin, string> = {
    PENDIENTE:  'Pendiente',
    EN_PROCESO: 'En Proceso',
    COMPLETADO: 'Completado',
    CANCELADO:  'Eliminado',
  }

  async function handleCambiarEstado(s: SolicitudAdmin, nuevoEstado: EstadoSolicitudAdmin, confirmacion?: string) {
    if (confirmacion && !confirm(confirmacion)) return

    const estadoAnterior = s.estado
    const normAnterior   = normalizarEstadoSolicitud(estadoAnterior)
    const normNuevo      = normalizarEstadoSolicitud(ESTADO_DB[nuevoEstado])

    setAplicando(prev => new Set(prev).add(s.idSolicitud))
    setSolicitudes(prev => prev.map(x => x.idSolicitud === s.idSolicitud ? { ...x, estado: ESTADO_DB[nuevoEstado] } : x))
    onCambioEstado?.(normAnterior, normNuevo)

    const res = await actualizarEstadoSolicitudAdmin(s.idSolicitud, nuevoEstado)
    if (!res.success) {
      alert(res.message ?? 'No se pudo actualizar el estado de la solicitud.')
      setSolicitudes(prev => prev.map(x => x.idSolicitud === s.idSolicitud ? { ...x, estado: estadoAnterior } : x))
      onCambioEstado?.(normNuevo, normAnterior)
    }
    setAplicando(prev => { const set = new Set(prev); set.delete(s.idSolicitud); return set })
  }

  const filtradas = useMemo(() => {
    let lista = solicitudes

    if (filtroEstado === 'todos_menos_cancelados') {
      lista = lista.filter(s => normalizarEstadoSolicitud(s.estado) !== 'cancelado')
    } else if (filtroEstado !== 'todos') {
      lista = lista.filter(s => normalizarEstadoSolicitud(s.estado) === filtroEstado)
    }
    if (fechaDesde) {
      const desde = new Date(`${fechaDesde}T00:00:00`).getTime()
      lista = lista.filter(s => new Date(s.fechaRegistro).getTime() >= desde)
    }
    if (fechaHasta) {
      const hasta = new Date(`${fechaHasta}T23:59:59`).getTime()
      lista = lista.filter(s => new Date(s.fechaRegistro).getTime() <= hasta)
    }

    return [...lista].sort((a, b) => {
      const ta = new Date(a.fechaRegistro).getTime()
      const tb = new Date(b.fechaRegistro).getTime()
      return orden === 'desc' ? tb - ta : ta - tb
    })
  }, [solicitudes, filtroEstado, fechaDesde, fechaHasta, orden])

  const totalPaginas  = Math.max(1, Math.ceil(filtradas.length / SOLICITUDES_POR_PAGINA))
  const paginaActual  = Math.min(pagina, totalPaginas)
  const paginadas     = filtradas.slice((paginaActual - 1) * SOLICITUDES_POR_PAGINA, paginaActual * SOLICITUDES_POR_PAGINA)

  const hayEstado         = cargando || error || solicitudes.length === 0
  const sinResultados     = !hayEstado && filtradas.length === 0
  const hayFiltrosActivos = filtroEstado !== 'todos' || fechaDesde !== '' || fechaHasta !== ''

  return (
    <div className="bg-white rounded-3xl shadow-sm ring-1 ring-black/5 overflow-hidden">
      {!hayEstado && (
        <div className="flex flex-wrap items-end gap-3 px-5 py-4 border-b border-zinc-100 bg-zinc-50/60">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-ink-muted uppercase tracking-wide">Estado</label>
            <select
              value={filtroEstado}
              onChange={e => handleFiltroEstado(e.target.value as FiltroEstadoSolicitud)}
              className="text-sm rounded-xl border border-zinc-200 px-3 py-1.5 text-ink bg-white focus:outline-none focus:ring-2 focus:ring-accent"
            >
              <option value="todos">Todos</option>
              <option value="todos_menos_cancelados">Todos menos cancelados</option>
              <option value="pendiente">Pendiente</option>
              <option value="en_proceso">En Proceso</option>
              <option value="completado">Completado</option>
              <option value="cancelado">Cancelado</option>
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-ink-muted uppercase tracking-wide">Desde</label>
            <input
              type="date"
              value={fechaDesde}
              onChange={e => handleFechaDesde(e.target.value)}
              className="text-sm rounded-xl border border-zinc-200 px-3 py-1.5 text-ink bg-white focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-xs font-bold text-ink-muted uppercase tracking-wide">Hasta</label>
            <input
              type="date"
              value={fechaHasta}
              onChange={e => handleFechaHasta(e.target.value)}
              className="text-sm rounded-xl border border-zinc-200 px-3 py-1.5 text-ink bg-white focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
          <button
            onClick={() => setOrden(prev => prev === 'desc' ? 'asc' : 'desc')}
            className="text-sm font-bold rounded-xl border border-zinc-200 px-3 py-1.5 text-ink hover:bg-zinc-50 transition-colors whitespace-nowrap"
          >
            Fecha {orden === 'desc' ? '↓ recientes primero' : '↑ antiguas primero'}
          </button>
          {hayFiltrosActivos && (
            <button
              onClick={handleLimpiarFiltros}
              className="text-xs font-bold text-ink-muted hover:text-ink underline underline-offset-2 ml-auto"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      )}

      {hayEstado ? (
        <EstadoTabla cargando={cargando} error={error} vacio={solicitudes.length === 0} mensajeVacio="Aún no hay solicitudes registradas" />
      ) : sinResultados ? (
        <div className="py-14 flex flex-col items-center gap-2 text-center">
          <span className="text-3xl">🔍</span>
          <p className="text-sm font-semibold text-ink-soft">Ninguna solicitud coincide con los filtros</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-100 text-left">
                  <th className="px-5 py-3 font-bold text-ink-muted text-xs uppercase tracking-wide">Cliente</th>
                  <th className="px-5 py-3 font-bold text-ink-muted text-xs uppercase tracking-wide">Servicio</th>
                  <th className="px-5 py-3 font-bold text-ink-muted text-xs uppercase tracking-wide">Estado</th>
                  <th className="px-5 py-3 font-bold text-ink-muted text-xs uppercase tracking-wide">Fecha</th>
                  <th className="px-5 py-3 font-bold text-ink-muted text-xs uppercase tracking-wide text-right">Técnicos</th>
                  <th className="px-5 py-3 font-bold text-ink-muted text-xs uppercase tracking-wide text-right">Acción</th>
                </tr>
              </thead>
              <tbody>
                {paginadas.map(s => {
                  const estadoNorm  = normalizarEstadoSolicitud(s.estado)
                  const enCurso     = aplicando.has(s.idSolicitud)
                  const puedeAnular = estadoNorm === 'pendiente' || estadoNorm === 'en_proceso'
                  return (
                    <tr key={s.idSolicitud} className="border-b border-zinc-50 last:border-0 hover:bg-zinc-50/60 transition-colors">
                      <td className="px-5 py-3 font-semibold text-ink whitespace-nowrap">{s.nombreCliente || '—'}</td>
                      <td className="px-5 py-3 text-ink-soft">{s.nombreServicio || '—'}</td>
                      <td className="px-5 py-3">{pillEstadoSolicitud(s.estado)}</td>
                      <td className="px-5 py-3 text-ink-muted whitespace-nowrap">{formatearFecha(s.fechaRegistro)}</td>
                      <td className="px-5 py-3 text-right">
                        <button
                          onClick={() => setDrawer({ idServicio: s.idServicio, nombreServicio: s.nombreServicio })}
                          className="px-3 py-1.5 rounded-full text-xs font-bold border border-zinc-200 text-ink hover:bg-zinc-50 transition-colors whitespace-nowrap"
                        >
                          Ver técnicos
                        </button>
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-2 flex-wrap">
                          {estadoNorm === 'pendiente' && (
                            <button
                              onClick={() => handleCambiarEstado(s, 'EN_PROCESO')}
                              disabled={enCurso}
                              className="px-3 py-1.5 rounded-full text-xs font-bold border border-blue-200 text-blue-600 hover:bg-blue-50 disabled:opacity-40 transition-colors whitespace-nowrap"
                            >
                              Marcar en proceso
                            </button>
                          )}
                          {estadoNorm === 'en_proceso' && (
                            <button
                              onClick={() => handleCambiarEstado(s, 'COMPLETADO')}
                              disabled={enCurso}
                              className="px-3 py-1.5 rounded-full text-xs font-bold border border-emerald-200 text-emerald-600 hover:bg-emerald-50 disabled:opacity-40 transition-colors whitespace-nowrap"
                            >
                              Marcar completado
                            </button>
                          )}
                          {puedeAnular && (
                            <button
                              onClick={() => handleCambiarEstado(s, 'CANCELADO', `¿Anular la solicitud de ${s.nombreCliente || 'este cliente'}?`)}
                              disabled={enCurso}
                              className="px-3 py-1.5 rounded-full text-xs font-bold border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-40 transition-colors whitespace-nowrap"
                            >
                              Anular
                            </button>
                          )}
                          {!puedeAnular && (
                            <span className="text-xs text-ink-muted">—</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <Paginacion
            pagina={paginaActual}
            totalPaginas={totalPaginas}
            total={filtradas.length}
            pageSize={SOLICITUDES_POR_PAGINA}
            onCambiar={setPagina}
          />
        </>
      )}

      {drawer && (
        <TecnicosPorServicioDrawer
          idServicio={drawer.idServicio}
          nombreServicio={drawer.nombreServicio}
          onClose={() => setDrawer(null)}
        />
      )}
    </div>
  )
}

// ── Página principal ────────────────────────────────────────────────────────

type TabId = 'usuarios' | 'tecnicos' | 'solicitudes'

function AdminDashboardPage() {
  const navigate = useNavigate()
  const user     = getUser()
  const nombre   = user?.nombres ?? 'Administrador'

  const [tab, setTab] = useState<TabId>('usuarios')
  const [stats, setStats] = useState<EstadisticasAdmin | null>(null)

  useEffect(() => {
    let cancelado = false
    obtenerEstadisticas().then(res => {
      if (!cancelado && res.success) setStats(res.estadisticas)
    }).catch(() => {})
    return () => { cancelado = true }
  }, [])

  function handleLogout() {
    clearSession()
    navigate('/')
  }

  function handleCambioEstadoSolicitud(anterior: EstadoSolicitudNorm, nuevo: EstadoSolicitudNorm) {
    setStats(prev => ajustarStatsSolicitud(prev, anterior, nuevo))
  }

  const tabs: { id: TabId; label: string }[] = [
    { id: 'usuarios',    label: 'Usuarios'    },
    { id: 'tecnicos',    label: 'Técnicos'    },
    { id: 'solicitudes', label: 'Solicitudes' },
  ]

  return (
    <div className="min-h-screen flex flex-col" style={{ background: BG }}>

      <Navbar
        className="px-8 py-3 bg-white/70 backdrop-blur-sm border-b border-white/40 sticky top-0 z-30"
        tabs={[]}
        rightSlot={
          <>
            <button className="relative w-9 h-9 rounded-full bg-black/10 hover:bg-black/20 flex items-center justify-center text-ink transition-colors">
              <IconBell />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 border-2 border-white" />
            </button>
            <PerfilDropdown user={user} onLogout={handleLogout} />
          </>
        }
      />

      <main className="flex-1 px-6 sm:px-8 py-8 overflow-y-auto">

        {/* Cabecera */}
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 bg-ink text-brand text-xs font-black px-3 py-1 rounded-full mb-3">
            <span>🛡️</span> Panel Administrador
          </div>
          <h1 className="text-3xl font-black text-ink">Hola, {nombre}</h1>
          <p className="text-ink-soft mt-1">Resumen general de la plataforma</p>
        </div>

        {/* Estadísticas */}
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
          <StatCard icon="👥" label="Usuarios totales"          value={stats?.totalUsuarios          ?? '—'} accent="brand"   />
          <StatCard icon="👷" label="Técnicos"                  value={stats?.totalTecnicos           ?? '—'} accent="accent"  />
          <StatCard icon="⏳" label="Solicitudes pendientes"    value={stats?.solicitudesPendientes   ?? '—'} accent="amber"   />
          <StatCard icon="🔧" label="Solicitudes en proceso"    value={stats?.solicitudesEnProceso    ?? '—'} accent="accent"  />
          <StatCard icon="✅" label="Solicitudes completadas"   value={stats?.solicitudesCompletadas  ?? '—'} accent="emerald" />
          <StatCard icon="🚫" label="Solicitudes canceladas"    value={stats?.solicitudesCanceladas   ?? '—'} accent="rose"    />
        </div>

        {/* Tabs */}
        <div className="inline-flex items-center gap-1 bg-white/70 backdrop-blur-sm rounded-full p-1 mb-5 shadow-sm">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-full text-sm font-bold transition-all duration-150 ${
                tab === t.id ? 'bg-ink text-white shadow-sm' : 'text-ink-soft hover:text-ink'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Contenido */}
        {tab === 'usuarios'    && <VistaUsuarios />}
        {tab === 'tecnicos'    && <VistaTecnicos />}
        {tab === 'solicitudes' && <VistaSolicitudes onCambioEstado={handleCambioEstadoSolicitud} />}
      </main>
    </div>
  )
}

export default AdminDashboardPage
