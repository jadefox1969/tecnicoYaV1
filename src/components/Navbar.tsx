import { Link } from 'react-router-dom'

function Navbar() {
  return (
    <nav className="flex items-center justify-between px-10 py-5">
      <Link to="/" className="flex items-center gap-2.5">
        <div className="w-9 h-9 bg-ink rounded-lg flex items-center justify-center shadow-sm">
          <span className="text-brand font-black text-base leading-none">T</span>
        </div>
        <span className="font-bold text-lg text-ink tracking-tight">TécnicoYa 1.0</span>
      </Link>

      <div className="flex items-center gap-8">
        {[
          { label: 'Cómo funciona', to: '/como-funciona' },
          { label: 'Servicios',     to: '/servicios'     },
          { label: 'Ayuda',         to: '/ayuda'         },
        ].map(({ label, to }) => (
          <Link
            key={to}
            to={to}
            className="text-sm font-medium text-ink-soft hover:text-ink transition-colors duration-150"
          >
            {label}
          </Link>
        ))}
      </div>
    </nav>
  )
}

export default Navbar
