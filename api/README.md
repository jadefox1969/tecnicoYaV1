# API PHP para ServicesV5

API REST para conectar la aplicación Expo con la base de datos MariaDB.

## 📁 Estructura de Archivos

```
api/
├── config/
│   └── database.php          # Configuración de base de datos
├── usuarios/
│   ├── registrar.php         # Endpoint para registro de usuarios
│   └── login.php            # Endpoint para login de usuarios
├── test.php                  # Archivo de prueba de la API
├── test-db.php               # Archivo de prueba de conexión a BD
├── .htaccess                 # Configuración de Apache
└── README.md                 # Este archivo
```

## 🗄️ Configuración de Base de Datos

### 1. Verificar Configuración
En `config/database.php`, asegúrate de que los datos coincidan con tu servidor:

```php
private $host = 'localhost';        // Tu host
private $db_name = 'services';      // Tu base de datos
private $username = 'root';         // Tu usuario
private $password = '';             // Tu contraseña (si la tienes)
```

### 2. Estructura de Tabla
La API espera una tabla `usuarios` con esta estructura:

```sql
CREATE TABLE usuarios (
    idUsuario INT(11) AUTO_INCREMENT PRIMARY KEY,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    ci VARCHAR(20) NOT NULL,
    correoElectronico VARCHAR(255) NOT NULL,
    contrasena VARCHAR(255) NOT NULL,
    nroCelular VARCHAR(20) NULL,
    fechaRegistro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado ENUM('REGISTRADO', 'ACTIVO', 'ANULADO') NULL
);
```

## 🧪 Pruebas de la API

### 1. Probar si la API está funcionando:
```
GET http://localhost/servicesV5/api/test.php
```

### 2. Probar conexión a la base de datos:
```
GET http://localhost/servicesV5/api/test-db.php
```

### 3. Probar registro de usuario:
```
POST http://localhost/servicesV5/api/usuarios/registrar
Content-Type: application/json

{
    "nombres": "Juan",
    "apellidos": "Pérez",
    "ci": "12345678",
    "correoElectronico": "juan@email.com",
    "contrasena": "password123",
    "nroCelular": "70012345"
}
```

## 🚀 Endpoints Disponibles

### POST /api/usuarios/registrar
Registra un nuevo usuario.

**Body:**
```json
{
    "nombres": "Juan",
    "apellidos": "Pérez",
    "ci": "12345678",
    "correoElectronico": "juan@email.com",
    "contrasena": "password123",
    "nroCelular": "70012345"
}
```

**Respuesta:**
```json
{
    "success": true,
    "message": "Usuario registrado correctamente",
    "idUsuario": 1
}
```

### POST /api/usuarios/login
Autentica un usuario existente.

**Body:**
```json
{
    "correoElectronico": "juan@email.com",
    "contrasena": "password123"
}
```

**Respuesta:**
```json
{
    "success": true,
    "message": "Login exitoso",
    "user": {
        "idUsuario": 1,
        "nombres": "Juan",
        "apellidos": "Pérez",
        "ci": "12345678",
        "correoElectronico": "juan@email.com",
        "nroCelular": "70012345",
        "estado": "ACTIVO",
        "fechaRegistro": "2025-08-16 15:38:00"
    }
}
```

## ⚙️ Configuración del Servidor

### 1. XAMPP
- Asegúrate de que Apache y MySQL estén funcionando
- Coloca la carpeta `api` en `htdocs/servicesV5/`

### 2. Permisos
- La carpeta `api` debe ser accesible desde el navegador
- Verifica que PHP tenga permisos para escribir en la base de datos

### 3. CORS
- La API ya incluye headers CORS para permitir peticiones desde Expo
- Si tienes problemas, verifica que mod_headers esté habilitado en Apache

## 🔍 Solución de Problemas

### Paso 1: Verificar que la API esté funcionando
1. Abre en tu navegador: `http://localhost/servicesV5/api/test.php`
2. Deberías ver un JSON con `"success": true`

### Paso 2: Verificar conexión a la base de datos
1. Abre en tu navegador: `http://localhost/servicesV5/api/test-db.php`
2. Verifica que muestre `"success": true` y la estructura de la tabla

### Paso 3: Verificar logs de error
- Revisa los logs de Apache en XAMPP
- Los logs de PHP están en `xampp/apache/logs/error.log`

### Paso 4: Verificar configuración de MariaDB
- Asegúrate de que la base de datos `services` exista
- Verifica que la tabla `usuarios` tenga la estructura correcta
- Confirma que el usuario `root` tenga permisos

## 🐛 Errores Comunes

### Error de conexión:
- Verifica que MariaDB esté funcionando
- Confirma credenciales en `database.php`
- Asegúrate de que la base de datos `services` exista

### Error 500:
- Revisa los logs de Apache
- Verifica permisos de archivos
- Confirma que PHP tenga extensión PDO habilitada

### CORS errors:
- Verifica que mod_headers esté habilitado
- Confirma que el .htaccess esté funcionando

### Error "Datos no válidos":
- Verifica que estés enviando JSON válido
- Confirma que el Content-Type sea `application/json`
- Revisa que todos los campos obligatorios estén presentes

## 📱 Pruebas desde Expo

### 1. Verificar URL de la API:
En `src/config/database.ts`, confirma que la URL sea:
```typescript
export const API_BASE_URL = 'http://localhost/servicesV5/api';
```

### 2. Probar desde la aplicación:
- Registra un usuario con datos válidos
- Verifica en la consola de Expo si hay errores
- Revisa los logs de la API para ver qué está pasando
