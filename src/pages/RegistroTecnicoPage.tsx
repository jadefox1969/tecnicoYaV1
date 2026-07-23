import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getUser } from '../services/authService'
import Navbar from '../components/Navbar'
import { listarServicios, type ServicioTecnico } from '../services/clienteService'
import { registrarTecnico } from '../services/tecnicoService'

const BG = 'radial-gradient(ellipse at 65% 35%, #FDE68A 0%, #FBBF24 40%, #F59E0B 100%)'

function IconChevronLeft() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="15 18 9 12 15 6"/>
    </svg>
  )
}

function IconChevronDown() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current text-ink-muted pointer-events-none">
      <path d="M7 10l5 5 5-5z"/>
    </svg>
  )
}

function IconCamera() {
  return (
    <svg viewBox="0 0 24 24" className="w-10 h-10 fill-current opacity-40">
      <path d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z"/>
      <path d="M9 3 7.17 5H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.17L15 3H9zm3 15a5 5 0 1 1 0-10 5 5 0 0 1 0 10z"/>
    </svg>
  )
}

function IconPin() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current flex-shrink-0">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/>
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
  const [geoLoading,   setGeoLoading]   = useState(true)
  const [geoEsGPS,     setGeoEsGPS]     = useState<boolean | null>(null)
  const [enviando,     setEnviando]     = useState(false)
  const [error,        setError]        = useState<string | null>(null)
  const inputFotoRef = useRef<HTMLInputElement>(null)

  // Cargar tipos de servicio
  useEffect(() => {
    listarServicios().then(res => {
      if (res.success) setServicios(res.servicios)
    })
  }, [])

  // Geolocalización
  function detectarUbicacion() {
    setGeoLoading(true)
    setGeoEsGPS(null)

    function usarDefault() {
      setUbicacion('Coordenadas GPS: -17.3895, -66.1568')
      setGeoEsGPS(false)
      setGeoLoading(false)
    }

    if (!navigator.geolocation) {
      usarDefault()
      return
    }
    navigator.geolocation.getCurrentPosition(
      pos => {
        setUbicacion(`Coordenadas GPS: ${pos.coords.latitude}, ${pos.coords.longitude}`)
        setGeoEsGPS(true)
        setGeoLoading(false)
      },
      usarDefault,
      { timeout: 6000, maximumAge: 60000 },
    )
  }

  useEffect(() => { detectarUbicacion() }, [])

  // Preview de foto
  useEffect(() => {
    if (!foto) { setPreview(null); return }
    const url = URL.createObjectURL(foto)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [foto])

  function handleFoto(e: { target: HTMLInputElement }) {
    setFoto(e.target.files?.[0] ?? null)
  }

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

  const labelCls = 'block text-sm font-semibold text-ink mb-1'
  const inputCls = 'w-full bg-white rounded-2xl px-4 py-3.5 text-ink placeholder:text-ink-muted border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-brand focus:border-transparent text-sm transition-all'

  return (
    <div className="min-h-screen flex flex-col" style={{ background: BG }}>

      <Navbar
        className="px-8 py-3 bg-white/70 backdrop-blur-sm border-b border-white/40 sticky top-0 z-30"
        tabs={[]}
      />

      <main className="flex-1 flex justify-center px-6 py-10">
        <div className="w-full max-w-lg">

          <Link
            to="/tecnico"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink/80 hover:text-ink mb-4 transition-colors"
          >
            <IconChevronLeft /> Volver
          </Link>

          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-black/5 p-7 sm:p-8">

            <div className="inline-flex items-center gap-2 bg-ink text-brand text-xs font-black px-3 py-1 rounded-full mb-4">
              <span>👷</span> Registro de técnico
            </div>

            <h1 className="text-2xl font-black text-ink">
              Registra tu perfil técnico
            </h1>
            <p className="text-ink-soft text-sm mt-1.5 mb-2.5 leading-relaxed">
              Completa estos datos para empezar a ofrecer tus servicios en la plataforma.
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">

              {/* Tipo de servicio */}
              <div>
                <label className={labelCls}>Tipo de servicio</label>
                <div className="relative">
                  <select
                    value={tipoServicio}
                    onChange={e => setTipoServicio(e.target.value)}
                    className={`${inputCls} appearance-none pr-10 cursor-pointer`}
                  >
                    <option value="">Seleccionar tipo de servicio</option>
                    {servicios.map(s => (
                      <option key={s.idServicio} value={s.nombreServicio}>{s.nombreServicio}</option>
                    ))}
                  </select>
                  <span className="absolute right-4 top-1/2 -translate-y-1/2">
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
                  placeholder="Ej. Av. América #123"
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
                <input
                  ref={inputFotoRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={handleFoto}
                />
                <button
                  type="button"
                  onClick={() => inputFotoRef.current?.click()}
                  className="block w-2/3 mx-auto aspect-square rounded-2xl border-2 border-dashed border-zinc-300 bg-zinc-50 hover:bg-zinc-100 transition-colors overflow-hidden"
                >
                  {preview ? (
                    <img src={preview} alt="Foto del taller" className="w-full h-full object-contain" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-ink-muted">
                      <IconCamera />
                      <span className="text-sm font-medium">Toca para tomar o elegir una foto</span>
                    </div>
                  )}
                </button>
              </div>

              {/* Ubicación */}
              <div className={`flex items-center gap-3 px-4 py-2.5 rounded-2xl border text-sm font-semibold transition-all ${
                geoLoading ? 'border-zinc-200 text-ink-muted bg-zinc-50' :
                geoEsGPS   ? 'border-emerald-400 text-emerald-600 bg-emerald-50' :
                             'border-amber-300 text-amber-700 bg-amber-50'
              }`}>
                <IconPin />
                <span className="flex-1">
                  {geoLoading ? 'Detectando ubicación…' :
                   geoEsGPS   ? 'Ubicación GPS obtenida ✓' :
                                'Ubicación aprox. (Cochabamba)'}
                </span>
                {!geoLoading && !geoEsGPS && navigator.geolocation && (
                  <button
                    type="button"
                    onClick={detectarUbicacion}
                    className="text-xs underline underline-offset-2 hover:text-amber-900 transition-colors"
                  >
                    Usar GPS
                  </button>
                )}
              </div>

              {/* Error */}
              {error && (
                <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5 text-center">
                  {error}
                </p>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={!puedeEnviar}
                className="w-full py-4 rounded-2xl bg-ink text-white font-black text-sm hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] transition-all mt-2"
              >
                {enviando ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                    Guardando…
                  </span>
                ) : (
                  'Guardar perfil técnico'
                )}
              </button>

            </form>
          </div>
        </div>
      </main>
    </div>
  )
}

export default RegistroTecnicoPage
