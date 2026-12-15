import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Button from '../components/Button'
import Input from '../components/Input'
import heroBg from '../assets/hero.png'
import politicasPrivacidadPdf from '../assets/politicasPrivacidad.pdf'
import { login, saveSession, getToken, validateToken, clearSession } from '../services/authService'
import { routePorRol } from '../services/rolRouting'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [verificandoSesion, setVerificandoSesion] = useState(true)
  const [showPrivacidad, setShowPrivacidad] = useState(false)
  const navigate = useNavigate()

  // ── Sesión existente: si ya hay un token válido, entrar directo sin pedir credenciales ──
  useEffect(() => {
    const token = getToken()
    if (!token) {
      setVerificandoSesion(false)
      return
    }
    let cancelado = false
    validateToken(token).then(async res => {
      if (cancelado) return
      if (res.success) {
        saveSession(token, res.user)
        await routePorRol(res.user, navigate, { replace: true })
      } else {
        clearSession()
        setVerificandoSesion(false)
      }
    }).catch(() => {
      if (cancelado) return
      setVerificandoSesion(false)
    })
    return () => { cancelado = true }
  }, [navigate])

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    if (password.length < 6 || password.length > 15) {
      setError('La contraseña debe tener entre 6 y 15 caracteres.')
      return
    }

    setLoading(true)

    try {
      const res = await login(email, password)
      if (!res.success) {
        setError(res.message)
        return
      }
      saveSession(res.token, res.user)
      await routePorRol(res.user, navigate)
    } catch {
      setError('No se pudo conectar con el servidor. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  if (verificandoSesion) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ background: 'radial-gradient(ellipse at 65% 35%, #FDE68A 0%, #FBBF24 40%, #F59E0B 100%)' }}
      >
        <div className="w-10 h-10 rounded-full border-4 border-ink/20 border-t-ink animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">

      {/* ── Panel izquierdo: imagen hero ── */}
      <div
        className="hidden lg:flex lg:w-[55%] xl:w-[60%] relative flex-col justify-between overflow-hidden"
        style={{
          backgroundImage: `url(${heroBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Overlay con gradiente en paleta ink + brand */}
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(160deg, rgba(15,15,15,0.78) 0%, rgba(217,119,6,0.55) 60%, rgba(15,15,15,0.85) 100%)',
          }}
        />

        {/* Contenido sobre la imagen */}
        <div className="relative z-10 flex flex-col h-full px-10 py-10 justify-between">

          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand/20 border border-brand/40 flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-brand fill-current" aria-hidden="true">
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
              </svg>
            </div>
            <span className="text-white font-black text-lg tracking-tight">AquiHay360.com</span>
          </div>

          {/* Texto central */}
          <div className="flex flex-col gap-5">
            <h2 className="text-white font-black text-4xl xl:text-5xl leading-tight tracking-tight max-w-[420px]">
              Conectamos Talleres y Tiendas con quienes más los necesitan
            </h2>
            <p className="text-white/75 text-base leading-relaxed max-w-[380px]">
              Gestiona tus servicios, recibe pedidos y crece tu negocio desde un solo lugar.
            </p>

            {/* Stats */}
            <div className="flex gap-8 pt-2">
              <div>
                <p className="text-brand font-black text-2xl">1.200+</p>
                <p className="text-white/60 text-xs font-medium mt-0.5">Talleres y Tiendas activas</p>
              </div>
              <div>
                <p className="text-brand font-black text-2xl">4.8<span className="text-lg">★</span></p>
                <p className="text-white/60 text-xs font-medium mt-0.5">Valoración media</p>
              </div>
              <div>
                <p className="text-brand font-black text-2xl">98%</p>
                <p className="text-white/60 text-xs font-medium mt-0.5">Clientes satisfechos</p>
              </div>
            </div>
          </div>

          {/* Footer del panel */}
          <p className="text-white/30 text-xs">
            UbuntuPomodoro © 2026 · AquiHay360.com
          </p>
        </div>
      </div>

      {/* ── Panel derecho: formulario ── */}
      <div
        className="flex-1 flex flex-col"
        style={{ background: 'radial-gradient(ellipse at 65% 35%, #FDE68A 0%, #FBBF24 40%, #F59E0B 100%)' }}
      >
        <Navbar />

        <main className="flex-1 flex items-center justify-center px-4 py-10">
          <div className="relative w-full max-w-[440px]">

            {/* Badge flotante sobre el card */}
            <div className="absolute -top-[22px] left-1/2 -translate-x-1/2 z-10">
              <span className="
                inline-flex items-center
                bg-ink text-brand
                text-[11px] font-black tracking-[0.18em] uppercase
                px-6 py-2.5 rounded-full
                shadow-lg whitespace-nowrap
              ">
                Iniciar Sesión
              </span>
            </div>

            {/* Card */}
            <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-black/5 px-9 pt-11 pb-9">

              {/* Título con borde acento */}
              <div className="border-2 border-accent rounded-2xl px-5 py-4 mb-4 text-center">
                <h1 className="text-[2rem] font-black leading-tight tracking-tight text-ink">
                  Bienvenido de<br />nuevo
                </h1>
              </div>

              <p className="text-sm text-ink-muted text-center leading-relaxed mb-7">
                Accedé para seguir con tus trabajos, pedidos y mensajes.
              </p>

              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <Input
                  label="Correo electrónico"
                  type="email"
                  placeholder="tu@email.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />

                <Input
                  label="Contraseña"
                  type="password"
                  placeholder="•••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  maxLength={15}
                />

                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 cursor-pointer text-ink-soft select-none">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={e => setRememberMe(e.target.checked)}
                      className="w-4 h-4 rounded accent-teal-600 cursor-pointer"
                    />
                    Recordarme
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-ink font-semibold underline underline-offset-2 hover:text-ink-soft transition-colors"
                  >
                    ¿Olvidaste tu contraseña?
                  </Link>
                </div>

                {error && (
                  <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 text-center">
                    {error}
                  </p>
                )}

                <Button type="submit" fullWidth disabled={loading}>
                  {loading ? 'Ingresando…' : 'Acceso'}
                </Button>
              </form>
<p className="text-center text-sm text-ink-muted mt-7">
                ¿No tienes cuenta?{' '}
                <Link to="/register" className="font-bold text-ink hover:text-ink-soft transition-colors">
                  Regístrate
                </Link>
              </p>

              <p className="text-center text-sm mt-2">
                <button
                  type="button"
                  onClick={() => setShowPrivacidad(true)}
                  className="font-semibold text-accent underline underline-offset-2 hover:text-ink transition-colors"
                >
                  Política de privacidad
                </button>
              </p>

            </div>

            {/* Insignia Google Play — debajo de la tarjeta, fuera de ella */}
            <div className="mt-6 flex flex-col items-center gap-2 text-center">
              <p className="text-sm font-semibold text-ink-soft">Llévanos en tu celular</p>
              <a
                href="https://play.google.com/store/apps/details?id=com.ecaballero.servicesV5"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block transition-transform duration-200 hover:scale-105"
              >
                <img
                  src="https://play.google.com/intl/es-419/badges/static/images/badges/es-419_badge_web_generic.png"
                  alt="Disponible en Google Play"
                  className="h-16 w-auto"
                />
              </a>
            </div>
          </div>
        </main>

        <footer className="text-center text-xs text-amber-800/60 font-medium py-5 lg:hidden">
          UbuntuPomodoro © 2026 · AquiHay360.com
        </footer>
      </div>

      {/* ── Modal: Política de privacidad ── */}
      {showPrivacidad && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-sm"
          onClick={() => setShowPrivacidad(false)}
        >
          <div
            className="bg-white rounded-3xl shadow-2xl ring-1 ring-black/5 w-full max-w-3xl h-[85vh] flex flex-col overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100">
              <h2 className="text-lg font-black tracking-tight text-ink">Política de privacidad</h2>
              <button
                type="button"
                onClick={() => setShowPrivacidad(false)}
                aria-label="Cerrar"
                className="w-9 h-9 rounded-full flex items-center justify-center text-ink-soft hover:bg-zinc-100 transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-current" strokeWidth="2" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
            <iframe
              src={politicasPrivacidadPdf}
              title="Política de privacidad"
              className="flex-1 w-full border-0"
            />
            <div className="px-6 py-3 border-t border-zinc-100 text-center">
              <a
                href={politicasPrivacidadPdf}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-accent underline underline-offset-2 hover:text-ink transition-colors"
              >
                Abrir en una pestaña nueva
              </a>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default LoginPage
