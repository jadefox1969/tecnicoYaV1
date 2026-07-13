import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Button from '../components/Button'
import Input from '../components/Input'
import { restablecerContrasena } from '../services/authService'

function ResetPasswordPage() {
  const { state }  = useLocation()
  const navigate   = useNavigate()
  const email      = (state as { email?: string })?.email ?? ''

  const [code, setCode]               = useState('')
  const [password, setPassword]       = useState('')
  const [confirmPassword, setConfirm] = useState('')
  const [error, setError]             = useState<string | null>(null)
  const [loading, setLoading]         = useState(false)

  function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault()
    void doSubmit()
  }

  async function doSubmit() {
    setError(null)
    setLoading(true)

    try {
      const res = await restablecerContrasena({
        email,
        codigo:             code,
        nuevaContrasena:    password,
        confirmarContrasena: confirmPassword,
      })

      if (!res.success) {
        setError(res.message)
        return
      }

      navigate('/')
    } catch {
      setError('No se pudo conectar con el servidor. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: 'radial-gradient(ellipse at 65% 35%, #FDE68A 0%, #FBBF24 40%, #F59E0B 100%)' }}
    >
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="relative w-full max-w-[440px]">

          <div className="absolute -top-[22px] left-1/2 -translate-x-1/2 z-10">
            <span className="
              inline-flex items-center
              bg-ink text-brand
              text-[11px] font-black tracking-[0.18em] uppercase
              px-6 py-2.5 rounded-full
              shadow-lg whitespace-nowrap
            ">
              Nueva contraseña
            </span>
          </div>

          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-black/5 px-9 pt-11 pb-9">

            <div className="border-2 border-accent rounded-2xl px-5 py-4 mb-4 text-center">
              <h1 className="text-[2rem] font-black leading-tight tracking-tight text-ink">
                Restablecer<br />contraseña
              </h1>
            </div>

            <p className="text-sm text-ink-muted text-center leading-relaxed mb-7">
              Usá el código de 4 dígitos que enviamos a tu correo y creá una nueva contraseña.
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <Input
                label="Correo electrónico"
                type="email"
                value={email}
                readOnly
              />

              <Input
                label="Código de verificación"
                type="text"
                placeholder="0000"
                value={code}
                onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
              />

              <Input
                label="Nueva contraseña"
                type="password"
                placeholder="Nueva contraseña"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />

              <Input
                label="Confirmar contraseña"
                type="password"
                placeholder="Repite la nueva contraseña"
                value={confirmPassword}
                onChange={e => setConfirm(e.target.value)}
              />

              {error && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 text-center">
                  {error}
                </p>
              )}

              <Button type="submit" fullWidth disabled={loading}>
                {loading ? 'Actualizando…' : 'Actualizar contraseña'}
              </Button>
            </form>

            <p className="text-center text-sm text-ink-muted mt-7">
              ¿No recibiste el código?{' '}
              <Link to="/forgot-password" className="font-bold text-ink hover:text-ink-soft transition-colors">
                Reenviar
              </Link>
            </p>

          </div>
        </div>
      </main>

      <footer className="text-center text-xs text-amber-800/60 font-medium py-5">
        UbuntuPomodoro © 2026 · AquiHay360.com
      </footer>
    </div>
  )
}

export default ResetPasswordPage
