import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Button from '../components/Button'
import Input from '../components/Input'
import heroBg from '../assets/hero.png'
import { login, saveSession } from '../services/authService'
import { esUsuarioTecnico } from '../services/tecnicoService'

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
      const esTecnico = await esUsuarioTecnico(res.user.idUsuario)
      navigate(esTecnico ? '/tecnico' : '/cliente')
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

              <div className="my-6 h-px bg-zinc-100" />

              {/* Descarga app Android */}
              <a
                href="https://expo.dev/accounts/ecaballero/projects/servicesV5/builds/02ce2b2c-9c9a-4584-a876-223a607b6ffa"
                download
                className="flex items-center justify-center gap-3 w-full py-3 rounded-2xl bg-zinc-900 text-white hover:bg-zinc-700 active:scale-[0.98] transition-all"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current flex-shrink-0" aria-hidden="true">
                  <path d="M17.523 15.341a.97.97 0 0 1-.97-.97V9.63a.97.97 0 1 1 1.94 0v4.741a.97.97 0 0 1-.97.97zm-11.046 0a.97.97 0 0 1-.97-.97V9.63a.97.97 0 1 1 1.94 0v4.741a.97.97 0 0 1-.97.97zM6.812 7.21c0-.313.254-.567.567-.567h9.242c.313 0 .567.254.567.567v8.5a.567.567 0 0 1-.567.567H6.38a.567.567 0 0 1-.567-.567V7.21zm1.927-3.94 1.028-1.892a.207.207 0 0 0-.366-.194L8.36 3.09a5.998 5.998 0 0 0-2.987 5.186h13.254A5.998 5.998 0 0 0 15.64 3.09l-1.04-1.906a.207.207 0 0 0-.367.194l1.029 1.892A5.952 5.952 0 0 0 12 2.548a5.952 5.952 0 0 0-3.261.722zM10.5 5.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0zm4.5 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0z"/>
                </svg>
                <div className="text-left leading-tight">
                  <p className="text-[10px] text-white/60 font-medium">Descarga la app</p>
                  <p className="text-sm font-black">AquiHay360.com para Android</p>
                </div>
              </a>
            </div>
          </div>
        </main>

        <footer className="text-center text-xs text-amber-800/60 font-medium py-5 lg:hidden">
          UbuntuPomodoro © 2026 · AquiHay360.com
        </footer>
      </div>

    </div>
  )
}

export default LoginPage
