const API = import.meta.env.VITE_API_BASE_URL as string

// ── Tipos ──────────────────────────────────────────────────────────────────

export type EstadisticasAdmin = {
  totalUsuarios:          number
  totalTecnicos:          number
  solicitudesPendientes:  number
  solicitudesEnProceso:   number
  solicitudesCompletadas: number
  solicitudesCanceladas:  number
}

export type UsuarioAdmin = {
  idUsuario:         number
  nombres:           string
  apellidos:         string
  correoElectronico: string
  nroCelular:        string
  estado:            'ACTIVO' | 'REGISTRADO' | 'INACTIVO'
  fechaRegistro:     string
  esTecnico:         boolean
}

export type TecnicoAdmin = {
  idTecnico:         number
  idUsuario:         number
  nombres:           string
  apellidos:         string
  correoElectronico: string
  direccion:         string
  nroRegistro:       string
  estado:            'ACTIVO' | 'INACTIVO'
  fechaRegistro:     string
  serviciosActivos:  number
}

export type SolicitudAdmin = {
  idSolicitud:    number
  idServicio:     number
  nombreCliente:  string
  nombreServicio: string
  estado:         string | null
  fechaRegistro:  string
}

export type TecnicoDeServicio = {
  idTecnico:         number
  nombres:           string
  apellidos:         string
  correoElectronico: string
  nroCelular:        string
  direccion:         string
  estado:            'ACTIVO' | 'INACTIVO'
}

type ApiOk<T> = { success: true } & T
type ApiErr  = { success: false; message: string }

// ── Helpers ────────────────────────────────────────────────────────────────

async function get<T>(endpoint: string): Promise<T> {
  const res  = await fetch(`${API}/admin/${endpoint}`)
  const data = await res.json().catch(() => ({
    success: false,
    message: `Error del servidor (${res.status})`,
  }))
  return data as T
}

async function postForm<T>(endpoint: string, data: Record<string, string | number>): Promise<T> {
  const fd = new FormData()
  Object.entries(data).forEach(([k, v]) => fd.append(k, String(v)))
  const res  = await fetch(`${API}/admin/${endpoint}`, { method: 'POST', body: fd })
  const json = await res.json().catch(() => ({ success: false, message: `Error (${res.status})` }))
  return json as T
}

// ── Endpoints ──────────────────────────────────────────────────────────────

export function obtenerEstadisticas() {
  return get<ApiOk<{ estadisticas: EstadisticasAdmin }> | ApiErr>('estadisticas.php')
}

export function listarUsuariosAdmin() {
  return get<ApiOk<{ usuarios: UsuarioAdmin[] }> | ApiErr>('listar-usuarios.php')
}

export function listarTecnicosAdmin() {
  return get<ApiOk<{ tecnicos: TecnicoAdmin[] }> | ApiErr>('listar-tecnicos.php')
}

export function listarSolicitudesAdmin() {
  return get<ApiOk<{ solicitudes: SolicitudAdmin[] }> | ApiErr>('listar-solicitudes.php')
}

export function actualizarEstadoUsuario(idUsuario: number, estado: 'ACTIVO' | 'INACTIVO') {
  return postForm<{ success: boolean; message?: string }>('actualizar-estado-usuario.php', { idUsuario, estado })
}

export type EstadoSolicitudAdmin = 'PENDIENTE' | 'EN_PROCESO' | 'COMPLETADO' | 'CANCELADO'

export function actualizarEstadoSolicitudAdmin(idSolicitud: number, estado: EstadoSolicitudAdmin) {
  return postForm<{ success: boolean; message?: string }>('actualizar-estado-solicitud.php', { idSolicitud, estado })
}

export async function listarTecnicosPorServicio(idServicio: number) {
  const url = new URL(`${API}/admin/listar-tecnicos-por-servicio.php`)
  url.searchParams.set('idServicio', String(idServicio))
  const res  = await fetch(url.toString())
  const data = await res.json().catch(() => ({ success: false, message: `Error (${res.status})` }))
  return data as ApiOk<{ tecnicos: TecnicoDeServicio[] }> | ApiErr
}
