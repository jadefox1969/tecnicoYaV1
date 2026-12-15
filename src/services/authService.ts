const BASE = `${import.meta.env.VITE_API_BASE_URL}/usuarios`

// ── Tipos ──────────────────────────────────────────────────────────────────

export type Usuario = {
  idUsuario: number
  nombres: string
  apellidos: string
  ci: string
  correoElectronico: string
  nroCelular: string
  estado: 'ACTIVO' | 'REGISTRADO' | 'INACTIVO'
  fechaRegistro: string
  rol?: 'ADMIN'
}

type ApiOk<T> = { success: true; message: string } & T
type ApiErr  = { success: false; message: string }

export type LoginResponse            = ApiOk<{ user: Usuario; token: string }> | ApiErr
export type RegisterResponse         = ApiOk<{ usuario: Usuario }>             | ApiErr
export type SolicitarRecuperacion    = ApiOk<Record<string, never>>            | ApiErr
export type RestablecerContrasena    = ApiOk<Record<string, never>>            | ApiErr
export type ValidateTokenResponse    = ApiOk<{ user: Usuario }>                | ApiErr

// ── Helper fetch ──────────────────────────────────────────────────────────

async function post<T>(endpoint: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}/${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  const data = await res.json().catch(() => ({
    success: false,
    message: `Error del servidor (${res.status})`,
  }))

  return data as T
}

// ── Endpoints ─────────────────────────────────────────────────────────────

export function login(correoElectronico: string, contrasena: string) {
  return post<LoginResponse>('login.php', { correoElectronico, contrasena })
}

export function register(data: {
  nombres: string
  apellidos: string
  ci: string
  correoElectronico: string
  contrasena: string
  nroCelular: string
}) {
  return post<RegisterResponse>('registrar.php', data)
}

export function solicitarRecuperacion(email: string) {
  return post<SolicitarRecuperacion>('solicitar-recuperacion.php', { email })
}

export function restablecerContrasena(data: {
  email: string
  codigo: string
  nuevaContrasena: string
  confirmarContrasena: string
}) {
  return post<RestablecerContrasena>('restablecer-contrasena.php', data)
}

export function validateToken(token: string) {
  return post<ValidateTokenResponse>('validate-token.php', { token })
}

// ── Sesión local ──────────────────────────────────────────────────────────

export function saveSession(token: string, user: Usuario) {
  localStorage.setItem('token', token)
  localStorage.setItem('user', JSON.stringify(user))
}

export function clearSession() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

export function getToken(): string | null {
  return localStorage.getItem('token')
}

export function getUser(): Usuario | null {
  const raw = localStorage.getItem('user')
  return raw ? (JSON.parse(raw) as Usuario) : null
}
