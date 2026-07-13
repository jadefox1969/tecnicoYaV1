import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

type Props = { isOpen: boolean; onClose: () => void }

const STATS = [
  { value: '1,200+', label: 'Técnicos activos' },
  { value: '13',     label: 'Especialidades' },
  { value: '98%',    label: 'Clientes satisfechos' },
  { value: '4.8★',   label: 'Valoración media' },
]

const FEATURES = [
  {
    emoji: '🚀',
    title: 'Más clientes, más ingresos',
    desc: 'Tu perfil visible para miles de personas en Cochabamba. Deja que los clientes lleguen a ti.',
  },
  {
    emoji: '📍',
    title: 'Geolocalización inteligente',
    desc: 'El sistema te conecta con los clientes más cercanos a tu ubicación en tiempo real.',
  },
  {
    emoji: '⚡',
    title: 'Respuesta instantánea',
    desc: 'Acepta o rechaza trabajos en segundos desde tu celular. Sin llamadas, sin esperas.',
  },
  {
    emoji: '💰',
    title: 'Sin intermediarios',
    desc: 'Nosotros conectamos. Vos cobrás directamente. Sin comisiones ocultas, sin sorpresas.',
  },
  {
    emoji: '🛡️',
    title: 'Perfiles verificados',
    desc: 'Todos los técnicos pasan por un proceso de registro. Clientes seguros, técnicos confiables.',
  },
  {
    emoji: '📈',
    title: 'Crecé digitalmente',
    desc: 'Construí tu reputación online con cada trabajo. Los clientes te califican y te recomiendan.',
  },
]

const CATEGORIES = [
  { emoji: '🔌', name: 'Electricista' },
  { emoji: '🔧', name: 'Plomería' },
  { emoji: '🎨', name: 'Pintura' },
  { emoji: '🏗️', name: 'Construcción' },
  { emoji: '🌿', name: 'Jardinería' },
  { emoji: '🧹', name: 'Limpieza' },
  { emoji: '💻', name: 'Computadoras' },
  { emoji: '🔩', name: 'Herrería' },
  { emoji: '📸', name: 'Fotografía' },
  { emoji: '🎵', name: 'Música' },
  { emoji: '🚗', name: 'Mecánica' },
  { emoji: '⚙️', name: 'Electrónica' },
  { emoji: '🔨', name: 'Chapería' },
]

export default function ServiciosModal({ isOpen, onClose }: Props) {
  const navigate = useNavigate()

  useEffect(() => {
    if (!isOpen) return
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [isOpen, onClose])

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 bg-black/80 backdrop-blur-md"
      style={{ animation: 'smFadeIn 0.2s ease' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <style>{`
        @keyframes smFadeIn  { from { opacity: 0 } to { opacity: 1 } }
        @keyframes smSlideUp { from { transform: translateY(20px); opacity: 0 } to { transform: translateY(0); opacity: 1 } }
        @keyframes smPulse   { 0%,100% { transform: scale(1) } 50% { transform: scale(1.04) } }
        .sm-cta { animation: smPulse 2.4s ease-in-out infinite; }
        .sm-cta:hover { animation: none; transform: scale(1.03); }
      `}</style>

      <div
        className="bg-white rounded-3xl w-full max-w-3xl flex flex-col overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.6)]"
        style={{ maxHeight: '92vh', animation: 'smSlideUp 0.28s ease' }}
      >
        {/* ── Hero ── */}
        <div
          className="relative flex-shrink-0 px-8 pt-8 pb-10 overflow-hidden"
          style={{ background: 'radial-gradient(ellipse at 70% 30%, #FDE68A 0%, #FBBF24 45%, #F59E0B 100%)' }}
        >
          {/* Círculos decorativos */}
          <div className="absolute -top-10 -right-10 w-48 h-48 rounded-full bg-white/20" />
          <div className="absolute top-4 right-8 w-24 h-24 rounded-full bg-white/15" />

          {/* Close */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/15 hover:bg-black/30 flex items-center justify-center text-ink text-sm font-bold transition-colors z-10"
          >✕</button>

          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-ink text-brand text-xs font-black px-3 py-1.5 rounded-full mb-4 uppercase tracking-wider">
            <span>⚡</span> UbuntuPomodoro · AquiHay360.com
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl font-black text-ink leading-[1.05] mb-3 tracking-tight">
            Tu negocio,<br />
            <span className="relative inline-block">
              sin límites.
              <span className="absolute -bottom-1 left-0 w-full h-1 bg-ink rounded-full opacity-30" />
            </span>
          </h1>
          <p className="text-ink/70 text-base font-medium max-w-md leading-relaxed">
            Conectamos técnicos y clientes en Cochabamba. Una plataforma diseñada para que vendas más, trabajes mejor y crezcas sin parar.
          </p>

          {/* Stats */}
          <div className="flex flex-wrap gap-3 mt-6">
            {STATS.map(s => (
              <div key={s.label} className="bg-white/60 backdrop-blur-sm rounded-2xl px-4 py-2.5 text-center">
                <div className="text-xl font-black text-ink leading-none">{s.value}</div>
                <div className="text-xs text-ink/60 font-semibold mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Scroll body ── */}
        <div className="overflow-y-auto flex-1 min-h-0">

          {/* Features grid */}
          <div className="px-6 pt-6 pb-2">
            <p className="text-xs font-black text-ink-muted uppercase tracking-widest mb-4">¿Por qué AquiHay360.com?</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {FEATURES.map(f => (
                <div
                  key={f.title}
                  className="flex gap-3 p-4 rounded-2xl bg-surface-muted hover:bg-amber-50 transition-colors"
                >
                  <span className="text-2xl flex-shrink-0 mt-0.5">{f.emoji}</span>
                  <div>
                    <div className="font-bold text-ink text-sm mb-0.5">{f.title}</div>
                    <div className="text-ink-soft text-xs leading-relaxed">{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Specialties */}
          <div className="px-6 pt-5 pb-2">
            <p className="text-xs font-black text-ink-muted uppercase tracking-widest mb-3">13 especialidades disponibles</p>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(c => (
                <span
                  key={c.name}
                  className="flex items-center gap-1.5 bg-ink text-white text-xs font-semibold px-3 py-1.5 rounded-full"
                >
                  {c.emoji} {c.name}
                </span>
              ))}
            </div>
          </div>

          {/* Dual value prop */}
          <div className="px-6 pt-5 pb-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl border-2 border-ink p-4">
              <div className="text-lg font-black text-ink mb-1">👤 Para clientes</div>
              <ul className="space-y-1.5">
                {[
                  'Encontrá técnicos verificados al instante',
                  'Compará opciones y elegí el mejor',
                  'Contacto directo, sin intermediarios',
                  'Seguimiento del estado de tu servicio',
                ].map(t => (
                  <li key={t} className="flex items-start gap-2 text-xs text-ink-soft">
                    <span className="text-brand font-black mt-0.5">✓</span> {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-ink text-white p-4">
              <div className="text-lg font-black text-brand mb-1">🔧 Para técnicos</div>
              <ul className="space-y-1.5">
                {[
                  'Ampliá tu cartera de clientes hoy',
                  'Gestioná todos tus servicios en un lugar',
                  'Recibí solicitudes sin hacer publicidad',
                  'Construí tu reputación digital',
                ].map(t => (
                  <li key={t} className="flex items-start gap-2 text-xs text-white/75">
                    <span className="text-brand font-black mt-0.5">✓</span> {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* ── Footer CTA ── */}
        <div className="flex-shrink-0 px-6 py-4 border-t border-surface-muted bg-white flex flex-col sm:flex-row items-center gap-3">
          <p className="text-xs text-ink-muted text-center sm:text-left flex-1">
            <span className="font-bold text-ink">UbuntuPomodoro © 2026</span> · Tu punto de encuentro digital en Cochabamba
          </p>
          <button
            className="sm-cta w-full sm:w-auto bg-ink text-brand font-black text-sm px-6 py-3 rounded-2xl shadow-lg hover:opacity-90 transition-opacity"
            onClick={() => { onClose(); navigate('/') }}
          >
            Empezar ahora →
          </button>
        </div>
      </div>
    </div>
  )
}
