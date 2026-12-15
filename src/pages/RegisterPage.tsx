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

// Límites según el tamaño de columna en la tabla `usuarios` (varchar)
const LIMITES = {
  nombres: 50,
  apellidos: 80,
  ci: 8,
  celular: 8,
  email: 40,
  password: 15,
} as const

function validarFormulario(form: FormState): string | null {
  if (!form.nombres.trim())                  return 'El nombre es requerido.'
  if (form.nombres.length > LIMITES.nombres)     return `El nombre no puede superar los ${LIMITES.nombres} caracteres.`
  if (!form.apellidos.trim())                return 'El apellido es requerido.'
  if (form.apellidos.length > LIMITES.apellidos) return `El apellido no puede superar los ${LIMITES.apellidos} caracteres.`
  if (!form.ci.trim())                       return 'El CI es requerido.'
  if (form.ci.length > LIMITES.ci)               return `El CI no puede superar los ${LIMITES.ci} caracteres.`
  if (!form.celular.trim())                  return 'El celular es requerido.'
  if (form.celular.length > LIMITES.celular)     return `El celular no puede superar los ${LIMITES.celular} caracteres.`
  if (!form.email.trim())                    return 'El correo electrónico es requerido.'
  if (form.email.length > LIMITES.email)         return `El correo no puede superar los ${LIMITES.email} caracteres.`
  if (form.password.length < 5 || form.password.length > LIMITES.password)
    return `La contraseña debe tener entre 5 y ${LIMITES.password} caracteres.`
  if (form.password !== form.confirmPassword) return 'Las contraseñas no coinciden.'
  return null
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

    const errorValidacion = validarFormulario(form)
    if (errorValidacion) {
      setError(errorValidacion)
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
                <Input label="Nombres"   type="text" placeholder="Juan Carlos" value={form.nombres}   onChange={handleChange('nombres')}   maxLength={LIMITES.nombres} />
                <Input label="Apellidos" type="text" placeholder="Pérez"        value={form.apellidos} onChange={handleChange('apellidos')} maxLength={LIMITES.apellidos} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input label="CI"      type="text" placeholder="12345678"     value={form.ci}      onChange={handleChange('ci')}      maxLength={LIMITES.ci} />
                <Input label="Celular" type="tel"  placeholder="+591 7000000" value={form.celular} onChange={handleChange('celular')} maxLength={LIMITES.celular} />
              </div>

              <Input label="Correo electrónico" type="email"    placeholder="tu@email.com" value={form.email}           onChange={handleChange('email')}           maxLength={LIMITES.email} />
              <Input label="Contraseña"         type="password" placeholder="•••••••"      value={form.password}        onChange={handleChange('password')}        maxLength={LIMITES.password} />
              <Input label="Confirmar contraseña" type="password" placeholder="•••••••"    value={form.confirmPassword} onChange={handleChange('confirmPassword')} maxLength={LIMITES.password} />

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
              Al registrarte aceptás nuestras Condiciones, la{' '}
              <a
                href={`${import.meta.env.VITE_API_BASE_URL.replace('/api', '')}/politicaPrivacidad/politicasPrivacidad.pdf`}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-2 text-ink font-medium"
              >Política de privacidad</a>
              {' y la Política de cookies.'}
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
        UbuntuPomodoro © 2026 · AquiHay360.com
      </footer>
    </div>
  )
}

export default RegisterPage
