import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Button from '../components/Button'
import Input from '../components/Input'
import heroBg from '../assets/hero.png'
import { login, saveSession } from '../services/authService'

function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const res = await login(email, password)
      if (!res.success) {
        setError(res.message)
        return
      }
      saveSession(res.token, res.user)
      navigate('/select-role')
    } catch {
      setError('No se pudo conectar con el servidor. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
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
            <span className="text-white font-black text-lg tracking-tight">TécnicoYa</span>
          </div>

          {/* Texto central */}
          <div className="flex flex-col gap-5">
            <h2 className="text-white font-black text-4xl xl:text-5xl leading-tight tracking-tight max-w-[420px]">
              Conectamos técnicos con quienes más los necesitan
            </h2>
            <p className="text-white/75 text-base leading-relaxed max-w-[380px]">
              Gestiona tus servicios, recibe pedidos y crece tu negocio desde un solo lugar.
            </p>

            {/* Stats */}
            <div className="flex gap-8 pt-2">
              <div>
                <p className="text-brand font-black text-2xl">1.200+</p>
                <p className="text-white/60 text-xs font-medium mt-0.5">Técnicos activos</p>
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
            UbuntuPomodoro © 2026 · TécnicoYa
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
            </div>
          </div>
        </main>

        <footer className="text-center text-xs text-amber-800/60 font-medium py-5 lg:hidden">
          UbuntuPomodoro © 2026 · TécnicoYa
        </footer>
      </div>

    </div>
  )
}

export default LoginPage
