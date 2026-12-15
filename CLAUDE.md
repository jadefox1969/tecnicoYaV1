# TécnicoYa Web v1 — Contexto del proyecto

## Qué es este proyecto

Plataforma web para conectar clientes con técnicos de servicios del hogar (electricidad, plomería, pintura, etc.). El frontend es una SPA en React/TypeScript; el backend es una API PHP externa alojada en `ubuntupomodoro.com`.

## Stack

| Capa | Tecnología |
|---|---|
| Framework | React 19 + TypeScript 6 |
| Build | Vite 8 |
| Estilos | Tailwind CSS v4 (`@import "tailwindcss"`) |
| Router | React Router DOM v7 |
| Backend | API REST PHP (XAMPP local + producción en ubuntupomodoro.com) |

## Comandos útiles

```bash
npm run dev      # servidor de desarrollo (Vite)
npm run build    # compilar (tsc + vite build)
npm run lint     # ESLint
npm run preview  # previsualizar build de producción
```

## Variables de entorno

`.env` en la raíz — solo una variable:

```
VITE_API_BASE_URL=https://ubuntupomodoro.com/api
```

En local puede apuntar a `http://localhost/api`.

## Estructura de `src/`

```
src/
├── assets/           imágenes y SVGs
├── components/
│   ├── Button.tsx         botón reutilizable (variant: primary | outline, size: sm | md | lg)
│   ├── Input.tsx          input con toggle de contraseña integrado
│   ├── Navbar.tsx         barra de navegación (props: tabs?, rightSlot?, className?)
│   ├── StatCard.tsx       tarjeta de estadística (icon, label, value, accent)
│   ├── EstadoPill.tsx     badge de estado genérico (tono: verde|ambar|rojo|azul|gris)
│   └── PerfilDropdown.tsx dropdown de perfil reutilizable (avatar, datos, ver perfil, cerrar sesión)
├── pages/
│   ├── LoginPage.tsx              login (split-panel desktop / mobile)
│   ├── RegisterPage.tsx           registro de usuario
│   ├── ForgotPasswordPage.tsx     solicitar recuperación
│   ├── ResetPasswordPage.tsx      restablecer contraseña
│   ├── SelectRolePage.tsx         selección de rol post-login
│   ├── ClienteDashboardPage.tsx   dashboard completo para rol cliente
│   ├── TecnicoDashboardPage.tsx   dashboard para rol técnico
│   ├── RegistroTecnicoPage.tsx    registro de perfil técnico (nuevo técnico)
│   └── AdminDashboardPage.tsx     dashboard para rol administrador
├── router/
│   └── index.tsx    todas las rutas (AppRouter)
├── services/
│   ├── authService.ts      login, register, recuperación, sesión localStorage
│   ├── clienteService.ts   todas las llamadas API del rol cliente
│   ├── tecnicoService.ts   todas las llamadas API del rol técnico
│   └── adminService.ts     todas las llamadas API del rol administrador
└── index.css        tema Tailwind con tokens de color personalizados
```

## Rutas registradas

| Ruta | Página |
|---|---|
| `/` | LoginPage |
| `/register` | RegisterPage |
| `/forgot-password` | ForgotPasswordPage |
| `/reset-password` | ResetPasswordPage |
| `/select-role` | SelectRolePage |
| `/cliente` | ClienteDashboardPage |
| `/tecnico` | TecnicoDashboardPage |
| `/registro-tecnico` | RegistroTecnicoPage |
| `/admin` | AdminDashboardPage |

## Sistema de diseño (tokens CSS)

Definidos en `src/index.css` bajo `@theme`:

```
brand       #F5C518  (amarillo — color principal)
brand-light #FDE68A
brand-dark  #D97706
ink         #0F0F0F  (negro — texto y fondos oscuros)
ink-soft    #52525B
ink-muted   #A1A1AA
accent      #0D9488  (teal — focus rings, enlaces)
accent-light #CCFBF1
surface      #FFFFFF
surface-muted #F4F4F5
```

**Convenciones de estilo:**
- Fondo de páginas y dashboards: `radial-gradient(ellipse at 65% 35%, #FDE68A 0%, #FBBF24 40%, #F59E0B 100%)`
- Cards principales: `bg-white rounded-3xl shadow-2xl ring-1 ring-black/5`
- Badge flotante sobre cards: `bg-ink text-brand ... rounded-full`
- Botón primario: `bg-ink text-white rounded-2xl font-black`
- Navbar en dashboards: `px-8 py-3 bg-white/70 backdrop-blur-sm border-b border-white/40 sticky top-0 z-30`, sin tabs (`tabs={[]}`), con `rightSlot` (campana + perfil)
- Avatar de perfil en navbar: `bg-brand text-ink` (amarillo con inicial en negro)

**Animaciones registradas en `@theme`:**
- `--animate-slide-in-right: slideInRight 0.25s ease-out` — usada en drawers

## Componente Navbar

Props: `tabs?: NavTab[]`, `rightSlot?: ReactNode`, `className?: string`  
- Si `tabs` tiene elementos: muestra los tabs en el centro (activo = `bg-ink text-white`)  
- Si `tabs={[]}` (array vacío): centro vacío — úsalo en dashboards para ocultar el menú público  
- Sin `tabs`: muestra links públicos por defecto (Cómo funciona, Servicios, Ayuda)  
- `className` default: `'px-10 py-5'` (compatible con páginas de auth)

## Autenticación y sesión

`authService.ts` expone:
- `login(email, password)` → POST `usuarios/login.php`
- `register(data)` → POST `usuarios/registrar.php`
- `solicitarRecuperacion(email)` → POST `usuarios/solicitar-recuperacion.php`
- `restablecerContrasena(data)` → POST `usuarios/restablecer-contrasena.php`
- `validateToken(token)` → POST `usuarios/validate-token.php`
- `saveSession(token, user)` / `getUser()` / `getToken()` / `clearSession()` — gestionan `localStorage`

Tipo `Usuario`:
```ts
{ idUsuario, nombres, apellidos, ci, correoElectronico, nroCelular, estado, fechaRegistro, rol?: 'ADMIN' }
```

**Login de administrador:** `login.php` primero busca el correo en la tabla `usuariosAdmin` (separada de `usuarios`, ver sección Base de datos). Si coincide, valida contraseña y responde con `user.rol = 'ADMIN'`; si no, sigue el flujo normal contra `usuarios`. En `LoginPage.tsx`, si `res.user.rol === 'ADMIN'` se navega a `/admin` directamente, sin pasar por la detección de técnico/cliente.

## Dashboard cliente (`/cliente`)

Layout: Navbar sticky (logo + campana + dropdown perfil) + área principal con fondo degradado amarillo.  
**Sin tabs de navegación** — solo muestra `VistaServicios` directamente.

**Vista Servicios:**
- Título + botón "Nuevo Servicio"
- Grid 3 columnas de `ServicioCard`
- Estados visibles: `Pendiente` (ámbar) · `En Proceso` (azul) · `Completado` (verde)
- Estados ocultos (filtrados al cargar): `Eliminado` · `Anulado` · `Cancelado` — la BD usa `"Eliminado"` como valor real para solicitudes anuladas por el cliente

**Modal "Nuevo Servicio"** (`ModalNuevoServicio`):
- Carga tipos de servicio desde la API al abrirse usando `listarServicios()`
- Campos: tipo de servicio (select) · descripción (textarea) · foto (file input, opcional) · ubicación (geolocation)
- `ubicacion` es **obligatoria** — el PHP la requiere; el botón submit queda deshabilitado hasta obtenerla
- Geolocalización: intenta GPS real → fallback a Cochabamba `-17.3895,-66.1568`
- Al enviar hace POST con `FormData`; en éxito dispara recarga de solicitudes

**`clienteService.ts`** expone:

| Función | Método | Endpoint |
|---|---|---|
| `listarSolicitudes(idCliente)` | GET | `cliente/serviciossolicitados.php` |
| `obtenerTecnicosAceptaron(idCliente)` | GET | `cliente/tecnicos-aceptaron-solicitudes.php` |
| `listarServicios()` | GET | `servicios/listar-servicios.php` |
| `crearSolicitud(FormData)` | POST | `cliente/nuevaSolicitudServicio.php` |
| `anularSolicitud(idSolicitud)` | POST | `cliente/anularSolicitudServicio.php` |
| `obtenerTecnicosInteresados(idSolicitud)` | GET | `servicios/tecnicos-aceptaron-solicitud.php` |
| `eliminarAceptacion(idAceptacion)` | POST | `servicios/eliminar-aceptacion-solicitud.php` |

`crearSolicitud` campos requeridos: `idCliente`, `idServicio`, `descripcionTrabajo`, `ubicacion`; opcional: `foto` (multipart).  
`obtenerTecnicosAceptaron` retorna `{ success: true, mapa: { "idSolicitud": count } }`.  
`listarServicios` retorna `{ success: true, servicios: [{ idServicio: "1", nombreServicio: "..." }] }` — `idServicio` como **string**.

Tipos exportados:
```ts
type Solicitud = { idSolicitud, idCliente, idServicio, descripcionTrabajo, fechaRegistro,
                   estado, foto, ubicacion, nombreServicio, interesados }
type ServicioTecnico = { idServicio: string, nombreServicio: string }
type TecnicoInteresado = { idAceptacionSolicitudServicio, idTecnico, nombres, apellidos,
                           direccion, nroCelular, correoElectronico, ubicacion, fecha }
```

URL de imágenes de solicitudes: `VITE_API_BASE_URL + /cliente/ + foto`  
(el campo `foto` en BD ya contiene `uploads/solicitud_xxx.jpg` — no duplicar el prefijo)

**Fetch de solicitudes en `ClienteDashboardPage`:**  
`listarSolicitudes` y `obtenerTecnicosAceptaron` se llaman en paralelo con `Promise.all`. El `mapa` se cruza por `idSolicitud` para asignar `interesados` real. Las solicitudes con estado `Eliminado`, `Anulado` o `Cancelado` se filtran antes de guardar en el estado (no se muestran).

**`ServicioCard`** muestra: thumbnail de foto (clickeable → visor fullscreen) · nombre servicio · interesados · fecha · badge de estado · categoría · ubicación · descripción · botones "Ver Detalles" (abre drawer de técnicos interesados) / "Anular" (solo si pendiente).

**Drawer técnicos interesados** (`ModalTecnicosInteresados`): panel lateral derecho, ancho 420 px, animación `slideInRight`. Lista técnicos con nombre, dirección, celular, botones llamar / ver mapa / eliminar aceptación.

**Helper `extraerCoordenadas`:** la BD guarda ubicación como `"Coordenadas GPS: -17.xxx, -66.xxx"`. Antes de usar en URL de Google Maps o mostrar en UI, se extrae la parte después de `"Coordenadas GPS: "`. Presente en `ClienteDashboardPage` y `TecnicoDashboardPage`.

## Dashboard técnico (`/tecnico`)

Layout: idéntico al del cliente — Navbar sticky sin tabs + fondo degradado amarillo.

**Estados:**
1. **Cargando** — spinner centrado
2. **Sin perfil** — card con mensaje + botón "Registrarme como técnico" → navega a `/registro-tecnico`
3. **Dashboard activo** — grid de todos los servicios del catálogo con toggle ACTIVO/DESACTIVADO

**Grid de servicios:**
- Muestra los 13 servicios del catálogo (`listarServicios()` de `clienteService`)
- Cruza con ofertas del técnico (`obtenerOfertasTecnico`)
- Cada card: emoji del servicio + nombre + toggle switch + botón "Ver clientes interesados" (solo si ACTIVO)
- Toggle llama a `toggleServicio` con actualización optimista y reversión en error
- Click "Ver clientes" → abre `InteresadosDrawer`

**`InteresadosDrawer`:** panel lateral derecho, carga lazy al abrir con `obtenerInteresados`. Cada cliente muestra nombre, descripción, fecha, foto, botones llamar/mapa, botones **Aceptar** / **Rechazar**. Tras responder recarga la lista.

**`tecnicoService.ts`** expone:

| Función | Método | Endpoint |
|---|---|---|
| `obtenerOfertasTecnico(idUsuario)` | POST | `servicios/obtener-todos-servicios-tecnico.php` |
| `toggleServicio(idUsuario, idServicio, estado)` | POST | `servicios/actualizar-estado-oferta.php` |
| `obtenerInteresados(idServicio, idUsuario)` | GET | `tecnicos/interesadosPorOfertas.php` |
| `responderSolicitud(idSolicitud, idUsuario, decision)` | POST | `servicios/aceptacion-solicitud-servicio.php` |
| `registrarTecnico(FormData)` | POST | `tecnicos/registrar.php` |

`obtenerOfertasTecnico` retorna `{ success, esTecnico: boolean, data: OfertaTecnico[] }`.  
`toggleServicio` estado: `'ACTIVO'` o `'DESACTIVADO'` — crea la oferta si no existe.  
`responderSolicitud` `decision`: `'ACEPTO'` o `'NOACEPTO'` — usa `accion: 'crear'`.  
`registrarTecnico` campos requeridos: `idUsuario`, `tipoServicio` (nombre del servicio), `direccion`, `numeroRegistro`, `fotoTaller` (file); opcional: `ubicacion`.

Tipos exportados:
```ts
type OfertaTecnico = { idOferta, idServicio, fechaOferta, estado: 'ACTIVO'|'DESACTIVADO', nombreServicio }
type ClienteInteresado = { idSolicitud, idCliente, nombreCliente, telefono, correo,
                           descripcionTrabajo, fechaRegistro, foto, ubicacion,
                           idServicio, estadoAceptacion: 'ACEPTO'|'NOACEPTO'|null }
```

**Dropdown de perfil** (ambos dashboards): avatar `bg-brand text-ink` (amarillo) · nombre + correo · filas CI / Celular / Estado · Ver perfil · Cerrar sesión.

## Registro de técnico (`/registro-tecnico`)

Formulario para crear perfil de técnico si el usuario no tiene uno:
- Tipo de servicio (select dinámico desde `listarServicios()` — misma función que el cliente)
- Dirección (texto)
- Número de registro (texto)
- Foto del taller (file con preview, `capture="environment"` para móvil)
- Geolocalización silenciosa en background (GPS real o fallback Cochabamba)
- Submit → POST `FormData` a `tecnicos/registrar.php` → redirige a `/tecnico`

## Dashboard admin (`/admin`)

Layout: idéntico patrón al de cliente/técnico — Navbar sticky sin tabs + fondo degradado amarillo + badge "🛡️ Panel Administrador".

**Estadísticas:** fila de 5 `StatCard` (usuarios totales, técnicos, solicitudes pendientes/en proceso/completadas) desde `obtenerEstadisticas()`.

**Selector de pestañas** (estado local, no rutas): Usuarios · Técnicos · Solicitudes — segmented control estilo `bg-white/70 rounded-full`, activo `bg-ink text-white`.

- **Vista Usuarios:** tabla con nombre, correo, celular, badge Rol (Cliente/Técnico vía `esTecnico`), badge Estado, fecha registro, botón Activar/Desactivar (actualización optimista + reversión en error, igual patrón que el toggle de servicios del técnico).
- **Vista Técnicos:** tabla con nombre, correo, dirección, número de registro, cantidad de servicios activos, estado, fecha. Solo lectura.
- **Vista Solicitudes:** tabla de las últimas 100 solicitudes de todos los clientes (cliente, servicio, badge estado, fecha). Solo lectura.

**`adminService.ts`** expone:

| Función | Método | Endpoint |
|---|---|---|
| `obtenerEstadisticas()` | GET | `admin/estadisticas.php` |
| `listarUsuariosAdmin()` | GET | `admin/listar-usuarios.php` |
| `listarTecnicosAdmin()` | GET | `admin/listar-tecnicos.php` |
| `listarSolicitudesAdmin()` | GET | `admin/listar-solicitudes.php` |
| `actualizarEstadoUsuario(idUsuario, estado)` | POST | `admin/actualizar-estado-usuario.php` |

`actualizarEstadoUsuario` estado: `'ACTIVO'` o `'INACTIVO'` — actualiza la columna `estado` en `usuarios`.

## Base de datos

**Servidor:** MariaDB 10.6 en localhost:3306  
**Base de datos:** `hupomod_01`  
**Charset:** `utf8mb4` (tablas creadas en `latin1` — OJO con tildes al insertar)

### Tabla `serviciostecnicos`

| Columna | Tipo | Notas |
|---|---|---|
| `idServicio` | int(11) AI PK | autoincrement |
| `nombreServicio` | varchar(100) | UNIQUE |
| `imagen` | varchar(80) | ruta relativa a la raíz del servidor |

**Registros actuales (13 servicios):**

| id | nombreServicio | imagen |
|---|---|---|
| 1 | Construcción | servicios/imagenes/conejoConstructor.png |
| 2 | Plomeria | servicios/imagenes/plomero.png |
| 4 | Electricista | servicios/imagenes/conejoElectricista.png |
| 6 | Chaperia | servicios/imagenes/chapero.png |
| 7 | Mecanico | servicios/imagenes/mecanico.jpg |
| 8 | Electronica | servicios/imagenes/electronico.png |
| 10 | Pintura | servicios/imagenes/pintor.png |
| 11 | Herreria | servicios/imagenes/herrero.png |
| 13 | Jardineria | servicios/imagenes/conejoJardinero.png |
| 14 | Limpieza de casa | servicios/imagenes/limpieza.png |
| 15 | Tec. Computadoras | servicios/imagenes/conejoTecnicoComputadoras.png |
| 17 | Fotografo | servicios/imagenes/conejoFotografo.png |
| 19 | Músico de eventos | servicios/imagenes/conejoMusico.png |

> El combo "Tipo de servicio" se carga dinámicamente desde `listarServicios()` en todos los formularios (cliente y técnico).

### Tabla `usuariosAdmin`

Tabla **separada** de `usuarios` — solo administradores, sin registro público (se crean a mano desde phpMyAdmin). Mismo shape que `usuarios`:

| Columna | Notas |
|---|---|
| `idUsuario` | int AI PK |
| `nombres`, `apellidos`, `ci` | — |
| `correoElectronico` | usado para el login |
| `contrasena` | hash `password_hash` |
| `nroCelular` | — |
| `estado` | `ACTIVO` |
| `fechaRegistro` | — |

`login.php` consulta esta tabla **antes** que `usuarios`; si el correo coincide, ese login se resuelve como admin (`rol: 'ADMIN'`) sin tocar la tabla `usuarios`.

## Lógica de negocio — Roles del sistema

El sistema tiene **dos roles** seleccionables tras el login (`/select-role`) — Cliente y Técnico — más un rol **Administrador** independiente, detectado automáticamente en `login.php` (no pasa por `/select-role`).

### Rol: Cliente
- Puede **solicitar servicios** de las categorías disponibles.
- Puede **anular** sus propias solicitudes (mientras no estén aceptadas o en progreso).
- Ve el estado de sus solicitudes: pendiente → en proceso → completado / anulado.

### Rol: Técnico
- Puede **registrar su perfil** de técnico si no lo tiene (`/registro-tecnico`).
- Puede **activar/desactivar** servicios que ofrece (toggle por categoría).
- Puede **ver clientes interesados** en cada servicio activo.
- Toma decisiones sobre cada solicitud: **aceptar** o **rechazar**.
- Flujo: activa servicio → cliente solicita → técnico acepta/rechaza → servicio en curso → completado.

### Resumen del flujo completo

```
[Técnico activa servicio en su dashboard]
        ↓
[Cliente solicita el servicio]
        ↓
[Técnico ve clientes interesados → acepta o rechaza]
        ↓
   Acepta → servicio "En Proceso" → "Completado"
   Rechaza → solicitud descartada
        ↓ (cliente puede anular antes de ser aceptada)
   Cliente anula → solicitud "Anulada" (estado BD: "Eliminado")
```

## API — Ubicación de los PHP en local

Los PHP viven en `c:\xampp\htdocs\AppServicesV5\api\`. Subdirectorios relevantes:

| Subcarpeta | Contenido |
|---|---|
| `cliente/` | serviciossolicitados, nuevaSolicitudServicio, anularSolicitudServicio, tecnicos-aceptaron-solicitudes |
| `servicios/` | listar-servicios, obtener-todos-servicios-tecnico, actualizar-estado-oferta, aceptacion-solicitud-servicio, tecnicos-aceptaron-solicitud, eliminar-aceptacion-solicitud |
| `tecnicos/` | registrar, obtener-servicios, interesadosPorOfertas |
| `usuarios/` | login (detecta admin vía `usuariosAdmin` antes que `usuarios`), registrar, recuperación de contraseña |
| `admin/` | estadisticas, listar-usuarios, listar-tecnicos, listar-solicitudes, actualizar-estado-usuario |

> **Importante:** el frontend (`.env`) apunta a `https://ubuntupomodoro.com/api`, no al XAMPP local — los cambios en `c:\xampp\htdocs\AppServicesV5\api\` deben subirse al servidor de producción (cPanel/FTP) para que el login de admin y los endpoints de `admin/` funcionen desde la app.

## Pendiente / próximos pasos

- Ruta para Términos y condiciones (`/condiciones`) y Política de privacidad (`/privacidad`)
- **Protección de rutas** — redirigir a `/` si no hay sesión activa en `localStorage`
- Manejo de estado global (si crece la complejidad)

## Empresa / créditos

UbuntuPomodoro © 2026 · TécnicoYa
