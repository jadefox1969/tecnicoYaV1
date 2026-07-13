import { useNavigate, Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { clearSession, getUser } from '../services/authService'

function SelectRolePage() {
  const navigate  = useNavigate()
  const user      = getUser()

  function handleLogout() {
    clearSession()
    navigate('/')
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: 'radial-gradient(ellipse at 65% 35%, #FDE68A 0%, #FBBF24 40%, #F59E0B 100%)' }}
    >
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="relative w-full max-w-[420px]">

          {/* Badge flotante */}
          <div className="absolute -top-[22px] left-1/2 -translate-x-1/2 z-10">
            <span className="
              inline-flex items-center
              bg-ink text-brand
              text-[11px] font-black tracking-[0.18em] uppercase
              px-6 py-2.5 rounded-full
              shadow-lg whitespace-nowrap
            ">
              Bienvenido
            </span>
          </div>

          {/* Card */}
          <div className="bg-white rounded-3xl shadow-2xl ring-1 ring-black/5 px-8 pt-11 pb-8 flex flex-col items-center gap-5">

            {/* Mascota / avatar */}
            <div className="w-24 h-24 rounded-full bg-brand shadow-lg flex items-center justify-center ring-4 ring-brand/30">
              <svg viewBox="0 0 64 64" className="w-14 h-14" fill="none" aria-hidden="true">
                {/* Cuerpo */}
                <ellipse cx="32" cy="46" rx="14" ry="12" fill="#0F0F0F"/>
                {/* Cabeza */}
                <circle cx="32" cy="24" r="13" fill="#0F0F0F"/>
                {/* Casco / visor */}
                <ellipse cx="32" cy="24" rx="9" ry="7" fill="#F5C518"/>
                {/* Ojo */}
                <circle cx="32" cy="24" r="4.5" fill="#0F0F0F"/>
                <circle cx="32" cy="24" r="2.5" fill="white"/>
                <circle cx="33" cy="23" r="1" fill="#0F0F0F"/>
                {/* Llave inglesa */}
                <rect x="44" y="38" width="4" height="14" rx="2" fill="#F5C518" transform="rotate(-35 44 38)"/>
                <circle cx="46" cy="38" r="3.5" fill="#F5C518" stroke="#0F0F0F" strokeWidth="1.2"/>
              </svg>
            </div>

            {/* Título */}
            <div className="border-2 border-accent rounded-2xl px-6 py-3 text-center w-full">
              <h1 className="text-[1.75rem] font-black leading-tight tracking-tight text-ink">
                Empecemos
              </h1>
            </div>

            {/* Email del usuario */}
            {user && (
              <p className="text-sm text-ink-muted font-medium -mt-1">
                {user.correoElectronico}
              </p>
            )}

            {/* Botones de rol */}
            <div className="flex flex-col gap-3 w-full mt-1">
              <button
                onClick={() => navigate('/cliente')}
                className="
                  w-full py-4 px-6 rounded-2xl
                  bg-ink text-white
                  text-base font-black tracking-wide
                  shadow-md hover:bg-zinc-800 active:scale-[0.98]
                  transition-all duration-150
                "
              >
                Como Cliente?
              </button>

              <button
                onClick={() => navigate('/tecnico')}
                className="
                  w-full py-4 px-6 rounded-2xl
                  bg-ink text-white
                  text-base font-black tracking-wide
                  shadow-md hover:bg-zinc-800 active:scale-[0.98]
                  transition-all duration-150
                "
              >
                Como Técnico de servicios?
              </button>
            </div>

            {/* Cerrar sesión */}
            <button
              onClick={handleLogout}
              className="text-sm font-semibold text-accent underline underline-offset-2 hover:text-accent/70 transition-colors mt-1"
            >
              Cerrar Sesión
            </button>

            {/* Términos */}
            <p className="text-[11px] text-ink-muted text-center leading-relaxed -mt-1">
              Al usar esta aplicación estás de acuerdo con nuestros{' '}
              <Link to="/condiciones" className="underline underline-offset-2 text-ink font-medium">
                Términos y condiciones
              </Link>
              {' '}y{' '}
              <Link to="/privacidad" className="underline underline-offset-2 text-ink font-medium">
                Política de privacidad
              </Link>
              {' '}de AquiHay360.com.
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

export default SelectRolePage
