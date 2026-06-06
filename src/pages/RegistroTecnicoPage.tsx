import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getUser } from '../services/authService'
import Navbar from '../components/Navbar'
import { listarServicios, type ServicioTecnico } from '../services/clienteService'
import { registrarTecnico } from '../services/tecnicoService'

const BG = 'radial-gradient(ellipse at 65% 35%, #FDE68A 0%, #FBBF24 40%, #F59E0B 100%)'

function IconCamera() {
  return (
    <svg viewBox="0 0 24 24" className="w-10 h-10 text-zinc-400" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
      <circle cx="12" cy="13" r="4"/>
    </svg>
  )
}

function IconChevronDown() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 text-zinc-400 pointer-events-none" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9"/>
    </svg>
  )
}

function RegistroTecnicoPage() {
  const navigate  = useNavigate()
  const user      = getUser()
  const idUsuario = user?.idUsuario ?? 0

  const [servicios,    setServicios]    = useState<ServicioTecnico[]>([])
  const [tipoServicio, setTipoServicio] = useState('')
  const [direccion,    setDireccion]    = useState('')
  const [nroRegistro,  setNroRegistro]  = useState('')
  const [foto,         setFoto]         = useState<File | null>(null)
  const [preview,      setPreview]      = useState<string | null>(null)
  const [ubicacion,    setUbicacion]    = useState<string | null>(null)
  const [enviando,     setEnviando]     = useState(false)
  const [error,        setError]        = useState<string | null>(null)

  // Cargar tipos de servicio
  useEffect(() => {
    listarServicios().then(res => {
      if (res.success) setServicios(res.servicios)
    })
  }, [])

  // Geolocalización silenciosa
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        pos => setUbicacion(`Coordenadas GPS: ${pos.coords.latitude}, ${pos.coords.longitude}`),
        ()  => setUbicacion('Coordenadas GPS: -17.3895, -66.1568'),
      )
    } else {
      setUbicacion('Coordenadas GPS: -17.3895, -66.1568')
    }
  }, [])

  // Preview de foto
  useEffect(() => {
    if (!foto) { setPreview(null); return }
    const url = URL.createObjectURL(foto)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [foto])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!tipoServicio || !direccion.trim() || !nroRegistro.trim() || !foto) {
      setError('Todos los campos son obligatorios, incluyendo la foto del taller.')
      return
    }
    setEnviando(true)
    setError(null)

    const fd = new FormData()
    fd.append('idUsuario',      String(idUsuario))
    fd.append('tipoServicio',   tipoServicio)
    fd.append('direccion',      direccion.trim())
    fd.append('numeroRegistro', nroRegistro.trim())
    if (ubicacion) fd.append('ubicacion', ubicacion)
    fd.append('fotoTaller', foto)

    const res = await registrarTecnico(fd)
    setEnviando(false)

    if (res.success) {
      navigate('/tecnico')
    } else {
      setError(res.message ?? 'Error al registrar. Intenta nuevamente.')
    }
  }

  const puedeEnviar = tipoServicio && direccion.trim() && nroRegistro.trim() && foto && !enviando

  const labelCls = 'block text-sm font-black text-ink mb-1.5'
  const inputCls = 'w-full bg-white rounded-2xl px-4 py-3.5 text-ink placeholder:text-zinc-400 border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-accent/40 text-sm'

  return (
    <div className="min-h-screen flex flex-col" style={{ background: BG }}>

      <Navbar
        className="px-6 py-3 bg-white/70 backdrop-blur-sm border-b border-white/40 sticky top-0 z-20"
        tabs={[]}
      />

      <main className="flex-1 px-6 py-8 w-full max-w-lg mx-auto">

        <h1 className="text-2xl font-black text-ink mb-7">
          Registro de servicios técnicos
        </h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">

          {/* Tipo de servicio */}
          <div>
            <label className={labelCls}>Tipo de servicio</label>
            <div className="relative">
              <select
                value={tipoServicio}
                onChange={e => setTipoServicio(e.target.value)}
                className={`${inputCls} appearance-none pr-10`}
              >
                <option value="">Seleccionar tipo de servicio</option>
                {servicios.map(s => (
                  <option key={s.idServicio} value={s.nombreServicio}>{s.nombreServicio}</option>
                ))}
              </select>
              <span className="absolute right-3 top-1/2 -translate-y-1/2">
                <IconChevronDown />
              </span>
            </div>
          </div>

          {/* Dirección */}
          <div>
            <label className={labelCls}>Dirección</label>
            <input
              type="text"
              value={direccion}
              onChange={e => setDireccion(e.target.value)}
              placeholder="Dirección"
              className={inputCls}
            />
          </div>

          {/* Número de registro */}
          <div>
            <label className={labelCls}>Número de registro</label>
            <input
              type="text"
              value={nroRegistro}
              onChange={e => setNroRegistro(e.target.value)}
              placeholder="Número de registro"
              className={inputCls}
            />
          </div>

          {/* Foto del taller */}
          <div>
            <label className={labelCls}>Foto del taller</label>
            <label className="block cursor-pointer">
              <div className={`
                w-full aspect-square max-h-56 bg-white rounded-2xl border-2
                ${foto ? 'border-accent/40' : 'border-zinc-200'}
                flex flex-col items-center justify-center overflow-hidden transition-colors
                hover:border-accent/60
              `}>
                {preview ? (
                  <img src={preview} alt="Foto del taller" className="w-full h-full object-cover" />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-zinc-400">
                    <IconCamera />
                    <span className="text-sm font-medium">Toca para tomar foto</span>
                  </div>
                )}
              </div>
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={e => setFoto(e.target.files?.[0] ?? null)}
                className="hidden"
              />
            </label>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-2xl px-4 py-3">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={!puedeEnviar}
            className="w-full py-4 rounded-2xl bg-ink text-white font-black text-base hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] transition-all shadow-sm mt-2"
          >
            {enviando ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                Guardando…
              </span>
            ) : (
              'Guardar servicio técnico'
            )}
          </button>

        </form>
      </main>
    </div>
  )
}

export default RegistroTecnicoPage
