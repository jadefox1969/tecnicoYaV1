import { Routes, Route } from 'react-router-dom'
import LoginPage        from '../pages/LoginPage'
import RegisterPage     from '../pages/RegisterPage'
import ForgotPasswordPage from '../pages/ForgotPasswordPage'
import ResetPasswordPage  from '../pages/ResetPasswordPage'
import SelectRolePage   from '../pages/SelectRolePage'
import ClienteDashboardPage from '../pages/ClienteDashboardPage'
import TecnicoDashboardPage  from '../pages/TecnicoDashboardPage'
import RegistroTecnicoPage   from '../pages/RegistroTecnicoPage'
import AdminDashboardPage    from '../pages/AdminDashboardPage'

export function AppRouter() {
  return (
    <Routes>
      <Route path="/"                element={<LoginPage />} />
      <Route path="/register"        element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password"  element={<ResetPasswordPage />} />
      <Route path="/select-role"     element={<SelectRolePage />} />
      <Route path="/cliente"         element={<ClienteDashboardPage />} />
      <Route path="/tecnico"          element={<TecnicoDashboardPage />} />
      <Route path="/registro-tecnico" element={<RegistroTecnicoPage />} />
      <Route path="/admin"           element={<AdminDashboardPage />} />
    </Routes>
  )
}
