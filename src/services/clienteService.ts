const API  = import.meta.env.VITE_API_BASE_URL as string
const BASE = `${API}/cliente`

// ── Tipos ──────────────────────────────────────────────────────────────────

export type Solicitud = {
  idSolicitud: number
  idCliente: number
  idServicio: number
  descripcionTrabajo: string
  fechaRegistro: string
  estado: string | null
  foto: string | null
  ubicacion: string | null
  puntaje: number
  idTecnicoCalificado: number | null
  nombreServicio: string
  interesados: number   // técnicos que mostraron interés en esta solicitud
  tecnicosDisponibles: number   // técnicos con esa categoría ACTIVA en todo el sistema
}

type ListarSolicitudesResponse =
  | { success: true;  solicitudes: Solicitud[] }
  | { success: false; message: string }

// ── Helper fetch ───────────────────────────────────────────────────────────

async function get<T>(endpoint: string, params: Record<string, string | number>): Promise<T> {
  const url = new URL(`${BASE}/${endpoint}`)
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)))

  const res = await fetch(url.toString(), {
    method: 'GET',
    headers: { 'Content-Type': 'application/json' },
  })

  const data = await res.json().catch(() => ({
    success: false,
    message: `Error del servidor (${res.status})`,
  }))

  return data as T
}

// ── Endpoints ──────────────────────────────────────────────────────────────

export function listarSolicitudes(idCliente: number) {
  return get<ListarSolicitudesResponse>('serviciossolicitados.php', { idCliente })
}

export function obtenerTecnicosAceptaron(idCliente: number) {
  return get<
    | { success: true;  mapa: Record<string, number> }
    | { success: false; message: string }
  >('tecnicos-aceptaron-solicitudes.php', { idCliente })
}

// ── Técnicos disponibles por categoría de servicio ──────────────────────────

export async function contarTecnicosPorServicio(): Promise<
  | { success: true;  mapa: Record<string, number> }
  | { success: false; message: string }
> {
  const res  = await fetch(`${API}/servicios/contar-tecnicos-por-servicio.php`)
  const data = await res.json().catch(() => ({ success: false, message: `Error (${res.status})` }))
  return data
}

// ── Servicios disponibles ──────────────────────────────────────────────────

export type ServicioTecnico = {
  idServicio: string
  nombreServicio: string
}

export async function listarServicios(): Promise<
  { success: true; servicios: ServicioTecnico[] } | { success: false; message: string }
> {
  const res  = await fetch(`${API}/servicios/listar-servicios.php`)
  const data = await res.json().catch(() => ({ success: false, message: `Error (${res.status})` }))
  return data
}

// ── Técnicos interesados por solicitud ────────────────────────────────────

export type TecnicoInteresado = {
  idAceptacionSolicitudServicio: number
  idTecnico: number
  nombres: string | null
  apellidos: string | null
  direccion: string | null
  nroCelular: string | null
  correoElectronico: string | null
  ubicacion: string | null
  fecha: string | null
}

export async function obtenerTecnicosInteresados(idSolicitud: number): Promise<
  { success: true; tecnicos: TecnicoInteresado[] } | { success: false; message: string }
> {
  const url = new URL(`${API}/servicios/tecnicos-aceptaron-solicitud.php`)
  url.searchParams.set('idSolicitud', String(idSolicitud))
  const res  = await fetch(url.toString())
  const data = await res.json().catch(() => ({ success: false, message: `Error (${res.status})` }))
  return data
}

export async function eliminarAceptacion(idAceptacion: number): Promise<{ success: boolean; message?: string }> {
  const res  = await fetch(`${API}/servicios/eliminar-aceptacion-solicitud.php`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idAceptacionSolicitudServicio: idAceptacion }),
  })
  const data = await res.json().catch(() => ({ success: false, message: `Error (${res.status})` }))
  return data
}

// ── Crear solicitud ────────────────────────────────────────────────────────

export async function crearSolicitud(formData: FormData): Promise<{ success: boolean; message?: string }> {
  const res  = await fetch(`${BASE}/nuevaSolicitudServicio.php`, { method: 'POST', body: formData })
  const data = await res.json().catch(() => ({ success: false, message: `Error (${res.status})` }))
  return data
}

export async function anularSolicitud(idSolicitud: number): Promise<{ success: boolean; message?: string }> {
  const url = `${BASE}/anularSolicitudServicio.php`
  const res  = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idSolicitud }),
  })
  const data = await res.json().catch(() => ({ success: false, message: `Error del servidor (${res.status})` }))
  return data
}

export async function calificarSolicitud(idSolicitud: number, idTecnico: number, puntaje: number): Promise<{ success: boolean; message?: string }> {
  const res  = await fetch(`${BASE}/calificarSolicitud.php`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idSolicitud, idTecnico, puntaje }),
  })
  const data = await res.json().catch(() => ({ success: false, message: `Error del servidor (${res.status})` }))
  return data
}
