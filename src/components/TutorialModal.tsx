import { useState, useEffect, useCallback } from 'react'

const TOTAL = 11
const TUTORIAL_BASE = (import.meta.env.VITE_API_BASE_URL as string).replace(/\/api\/?$/, '/tutorial')
const images = Array.from({ length: TOTAL }, (_, i) => `${TUTORIAL_BASE}/Diapositiva${i + 1}.PNG`)

type Props = { isOpen: boolean; onClose: () => void }

export default function TutorialModal({ isOpen, onClose }: Props) {
  const [current, setCurrent] = useState(0)

  const goNext = useCallback(() => setCurrent(c => Math.min(c + 1, TOTAL - 1)), [])
  const goPrev = useCallback(() => setCurrent(c => Math.max(c - 1, 0)), [])

  useEffect(() => {
    if (!isOpen) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goNext()
      if (e.key === 'ArrowLeft') goPrev()
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [isOpen, goNext, goPrev, onClose])

  useEffect(() => {
    if (isOpen) setCurrent(0)
  }, [isOpen])

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [isOpen])

  if (!isOpen) return null

  const progress = ((current + 1) / TOTAL) * 100
  const isFirst = current === 0
  const isLast = current === TOTAL - 1

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 bg-black/80 backdrop-blur-md"
      style={{ animation: 'tyFadeIn 0.2s ease' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <style>{`
        @keyframes tyFadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes tySlideUp { from { transform: translateY(18px); opacity: 0 } to { transform: translateY(0); opacity: 1 } }
      `}</style>

      <div
        className="bg-white rounded-2xl w-full max-w-4xl flex flex-col overflow-hidden shadow-[0_32px_80px_rgba(0,0,0,0.55)]"
        style={{ maxHeight: '92vh', animation: 'tySlideUp 0.25s ease' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-ink flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-brand flex items-center justify-center font-black text-sm text-ink">T</div>
            <span className="text-white font-bold text-base tracking-tight">AquiHay360.com</span>
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wide bg-brand/20 text-brand">
              Guía de uso
            </span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center text-white text-sm transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Progress bar */}
        <div className="h-0.5 bg-zinc-100 flex-shrink-0">
          <div
            className="h-full bg-brand transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Image */}
        <div className="flex-1 min-h-0 bg-[#111] flex items-center justify-center overflow-hidden">
          <img
            key={current}
            src={images[current]}
            alt={`Diapositiva ${current + 1}`}
            className="w-full h-full object-contain"
            style={{ maxHeight: 'calc(92vh - 112px)' }}
          />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 py-3 border-t border-zinc-100 bg-zinc-50 flex-shrink-0 gap-3">
          <button
            onClick={goPrev}
            disabled={isFirst}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold bg-white border border-black/10 hover:bg-zinc-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all flex-shrink-0"
          >
            ← <span className="hidden sm:inline">Anterior</span>
          </button>

          {/* Dots */}
          <div className="flex items-center gap-1.5 flex-1 justify-center flex-wrap">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className="h-2 rounded-full transition-all duration-200 border-none cursor-pointer"
                style={{
                  width: i === current ? 20 : 8,
                  background: i === current ? '#F5C518' : '#d4d4d8',
                }}
                aria-label={`Ir a diapositiva ${i + 1}`}
              />
            ))}
          </div>

          <button
            onClick={isLast ? onClose : goNext}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold bg-ink text-white hover:opacity-90 transition-all flex-shrink-0"
          >
            <span className="hidden sm:inline">{isLast ? 'Finalizar' : 'Siguiente'}</span>
            {isLast ? ' ✓' : ' →'}
          </button>
        </div>
      </div>
    </div>
  )
}
