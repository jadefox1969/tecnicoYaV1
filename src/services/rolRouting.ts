import type { NavigateFunction } from 'react-router-dom'
import type { Usuario } from './authService'
import { esUsuarioTecnico } from './tecnicoService'

// El sistema no persiste el rol Cliente/Técnico: solo `rol?: 'ADMIN'` viaja en el
// `Usuario`. Cliente vs Técnico se resuelve en runtime consultando si la cuenta
// tiene perfil de técnico (`esUsuarioTecnico`). Este helper centraliza esa
// decisión de ruteo para no duplicarla en cada flujo de autenticación.
export async function routePorRol(
  user: Usuario,
  navigate: NavigateFunction,
  opts: { replace?: boolean } = {},
): Promise<void> {
  const { replace = false } = opts

  if (user.rol === 'ADMIN') {
    navigate('/admin', { replace })
    return
  }

  const esTecnico = await esUsuarioTecnico(user.idUsuario)
  navigate(esTecnico ? '/tecnico' : '/cliente', { replace })
}
