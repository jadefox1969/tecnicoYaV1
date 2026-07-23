const API = import.meta.env.VITE_API_BASE_URL as string

// ── Tipos ──────────────────────────────────────────────────────────────────────

export type OfertaTecnico = {
  idOferta:      number
  idServicio:    number
  fechaOferta:   string
  estado:        'ACTIVO' | 'DESACTIVADO'
  nombreServicio: string
}

export type ClienteInteresado = {
  idSolicitud:       number
  idCliente:         number
  nombreCliente:     string | null
  telefono:          string | null
  correo:            string | null
  descripcionTrabajo: string | null
  fechaRegistro:     string | null
  foto:              string | null
  ubicacion:         string | null
  idServicio:        number | null
  estadoAceptacion:  'ACEPTO' | 'NOACEPTO' | null
}

// ── Helpers ────────────────────────────────────────────────────────────────────

async function postForm<T>(endpoint: string, data: Record<string, string | number>): Promise<T> {
  const fd = new FormData()
  Object.entries(data).forEach(([k, v]) => fd.append(k, String(v)))
  const res  = await fetch(`${API}/${endpoint}`, { method: 'POST', body: fd })
  const json = await res.json().catch(() => ({ success: false, message: `Error (${res.status})` }))
  return json as T
}

// ── Endpoints ──────────────────────────────────────────────────────────────────

export async function obtenerOfertasTecnico(idUsuario: number): Promise<
  | { success: true;  esTecnico: boolean; data: OfertaTecnico[] }
  | { success: false; message: string }
> {
  const res = await postForm<{ success: boolean; message?: string; data: OfertaTecnico[] }>(
    'servicios/obtener-todos-servicios-tecnico.php',
    { idUsuario },
  )
  if (res.success) {
    const esTecnico = !(res.message?.toLowerCase().includes('no es'))
    return { success: true, esTecnico, data: res.data ?? [] }
  }
  return { success: false, message: res.message ?? 'Error' }
}

export async function contarPendientesTecnico(idUsuario: number): Promise<
  | { success: true;  mapaPendientes: Record<string, number>; mapaAceptados: Record<string, number> }
  | { success: false; message: string }
> {
  const url = new URL(`${API}/servicios/contar-pendientes-tecnico.php`)
  url.searchParams.set('idUsuario', String(idUsuario))
  const res  = await fetch(url.toString())
  const data = await res.json().catch(() => ({ success: false, message: `Error (${res.status})` }))
  return data
}

export async function esUsuarioTecnico(idUsuario: number): Promise<boolean> {
  const res = await obtenerOfertasTecnico(idUsuario)
  return res.success && res.esTecnico
}

export async function toggleServicio(
  idUsuario: number,
  idServicio: number,
  estado: 'ACTIVO' | 'DESACTIVADO',
): Promise<{ success: boolean; message?: string }> {
  return postForm('servicios/actualizar-estado-oferta.php', { idUsuario, idServicio, estado })
}

export async function obtenerInteresados(
  idServicio: number,
  idUsuario: number,
): Promise<{ success: true; interesados: ClienteInteresado[] } | { success: false; message: string }> {
  const url = new URL(`${API}/tecnicos/interesadosPorOfertas.php`)
  url.searchParams.set('idServicio', String(idServicio))
  url.searchParams.set('idUsuario',  String(idUsuario))
  const res  = await fetch(url.toString())
  const data = await res.json().catch(() => ({ success: false, message: `Error (${res.status})` }))
  return data
}

export async function registrarTecnico(
  formData: FormData,
): Promise<{ success: boolean; message?: string }> {
  const res  = await fetch(`${API}/tecnicos/registrar.php`, { method: 'POST', body: formData })
  const data = await res.json().catch(() => ({ success: false, message: `Error (${res.status})` }))
  return data
}

export async function responderSolicitud(
  idSolicitud: number,
  idUsuario:   number,
  decision:    'ACEPTO' | 'NOACEPTO',
): Promise<{ success: boolean; message?: string }> {
  return postForm('servicios/aceptacion-solicitud-servicio.php', {
    accion:      'crear',
    idSolicitud,
    idUsuario,
    estado:      decision,
  })
}
