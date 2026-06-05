import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Button from '../components/Button'
import Input from '../components/Input'
import { register } from '../services/authService'

type FormState = {
  nombres: string
  apellidos: string
  ci: string
  celular: string
  email: string
  password: string
  confirmPassword: string
}

function RegisterPage() {
  const [form, setForm] = useState<FormState>({
    nombres: '',
    apellidos: '',
    ci: '',
    celular: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError]     = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = (field: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm(prev => ({ ...prev, [field]: e.target.value }))

  function handleSubmit(e: { preventDefault(): void }) {
    e.preventDefault()
    void doSubmit()
  }

  async function doSubmit() {
    setError(null)

    if (form.password !== form.confirmPassword) {
      setError('Las contraseñas no coinciden.')
      return
    }

    setLoading(true)
    try {
      const res = await register({
        nombres:           form.nombres,
        apellidos:         form.apellidos,
        ci:                form.ci,
        correoElectronico: form.email,
        contrasena:        form.password,
        nroCelular:        form.celular,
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

      <main className="flex-1 flex items-center justify-center px-4 py-6">
        <div className="relative w-full max-w-[440px]">

          {/* Badge flotante */}
          <div className="absolute -top-[22px] left-1/2 -translate-x-1/2 z-10">
            <span className="
              inline-flex items-center
              bg-ink text-brand
              text-[11px] font-black tracking-[0.18em] uppercase
              px-6 py-2.5 rounded-full
              shadow-lg whitespace-nowrap
            ">
              Nueva Cuenta
            </span>
          </div>

          {/* Card */}
          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-black/5 px-7 pt-9 pb-7">

            {/* Título */}
            <div className="border-2 border-accent rounded-xl px-4 py-2.5 mb-5 text-center">
              <h1 className="text-2xl font-black leading-tight tracking-tight text-ink">
                Regístrate ahora
              </h1>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3">

              <div className="grid grid-cols-2 gap-3">
                <Input label="Nombres"   type="text" placeholder="Juan Carlos" value={form.nombres}   onChange={handleChange('nombres')} />
                <Input label="Apellidos" type="text" placeholder="Pérez"        value={form.apellidos} onChange={handleChange('apellidos')} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input label="CI"      type="text" placeholder="12345678"     value={form.ci}      onChange={handleChange('ci')} />
                <Input label="Celular" type="tel"  placeholder="+591 7000000" value={form.celular} onChange={handleChange('celular')} />
              </div>

              <Input label="Correo electrónico" type="email"    placeholder="tu@email.com" value={form.email}           onChange={handleChange('email')} />
              <Input label="Contraseña"         type="password" placeholder="•••••••"      value={form.password}        onChange={handleChange('password')} />
              <Input label="Confirmar contraseña" type="password" placeholder="•••••••"    value={form.confirmPassword} onChange={handleChange('confirmPassword')} />

              {error && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 text-center">
                  {error}
                </p>
              )}

              <Button type="submit" fullWidth className="mt-1" disabled={loading}>
                {loading ? 'Registrando…' : 'Registrarse'}
              </Button>
            </form>

            {/* Texto legal */}
            <p className="text-[10px] text-ink-muted text-center leading-relaxed mt-4">
              Al registrarte aceptás nuestras{' '}
              <Link to="/condiciones" className="underline underline-offset-2 text-ink font-medium">Condiciones</Link>
              {', la '}
              <Link to="/privacidad" className="underline underline-offset-2 text-ink font-medium">Política de privacidad</Link>
              {' y la '}
              <Link to="/cookies" className="underline underline-offset-2 text-ink font-medium">Política de cookies</Link>.
            </p>

            <p className="text-center text-sm text-ink-muted mt-3">
              ¿Ya tenés cuenta?{' '}
              <Link to="/" className="font-bold text-ink hover:text-ink-soft transition-colors">
                Iniciar sesión
              </Link>
            </p>
          </div>
        </div>
      </main>

      <footer className="text-center text-xs text-amber-800/60 font-medium py-5">
        UbuntuPomodoro © 2026 · TécnicoYa
      </footer>
    </div>
  )
}

export default RegisterPage
