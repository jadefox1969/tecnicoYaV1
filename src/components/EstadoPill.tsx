type Tono = 'verde' | 'ambar' | 'rojo' | 'azul' | 'gris'

const tonoClasses: Record<Tono, string> = {
  verde: 'bg-emerald-100 text-emerald-700',
  ambar: 'bg-amber-100 text-amber-700',
  rojo:  'bg-red-100 text-red-600',
  azul:  'bg-blue-100 text-blue-700',
  gris:  'bg-zinc-100 text-zinc-600',
}

function EstadoPill({ label, tono }: { label: string; tono: Tono }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${tonoClasses[tono]}`}>
      {label}
    </span>
  )
}

export default EstadoPill
