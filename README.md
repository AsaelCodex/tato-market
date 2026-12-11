# Tato Market - Tienda en línea con panel de administración

## Descripción

Tienda en línea con un backend en Node.js y frontend, donde los clientes puedan ver productos con su foto, armar un carrito y hacer
pedidos, y un administrador gestionando productos y pedidos desde un panel adicional.

## Stack Tecnológico

* **Backend:** Node.js, Express, MongoDB, Mongoose (Arquitectura MVC)
* **Seguridad y Autenticación:** JSON Web Tokens (JWT) y `bcryptjs`
* **Frontend:** React, Vite, CSS3

## Estructura del Proyecto

```text
.
├── backend/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── uploads/seed-images/
│   ├── .env.example
│   ├── app.js
│   ├── seed.js
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── public/
│   ├── src/
│   ├── index.html
│   ├── package.json
│   └── package-lock.json
└── README.md
```

## Instalación y ejecución local

Necesitas una instancia de MongoDB en ejecución o una conexión a Atlas con permisos de escritura.

Clona el repositorio con `git clone https://github.com/AsaelCodex/tato-market.git` o descomprime el proyecto si lo recibiste en un archivo comprimido. En ambos casos, abre PowerShell en la carpeta que contiene directamente `README.md`, `backend/` y `frontend/`.

### Backend

```powershell
Set-Location .\backend
Copy-Item .env.example .env
notepad .env
```

En una instalación existente, edita el `.env` que ya tienes al haber ejecutado los comando de arriba. Configura estas variables y guarda el archivo.

- `MONGODB_URI` debe apuntar a la base de datos que desees usar. Para MongoDB local en el puerto habitual, usa `mongodb://127.0.0.1:27017/tato_market`. En Atlas, usa la cadena de conexión de tu clúster con el nombre de la base indicado antes de los parámetros de la URI.
- `PORT` puede quedar vacío para usar `3000`.
- `JWT_SECRET` debe contener una clave larga, aleatoria y privada.

Mantén `backend/.env` fuera de Git y del ZIP. En la misma terminal, ejecuta estos comandos en orden. Espera a que la siembra termine antes de iniciar el servidor.

```powershell
npm install
npm run seed
npm run dev
```

**La siembra borra los productos, usuarios y pedidos de la base configurada y vuelve a cargar los datos de prueba.** El script verifica y conserva las seis fotos incluidas en `backend/uploads/seed-images/` y elimina de `backend/uploads/` las demás imágenes.

### Frontend

Abre otra terminal PowerShell en la carpeta que contiene el README.

```powershell
Set-Location .\frontend
npm install
npm run dev
```

Abre la URL que imprime Vite, normalmente `http://localhost:5173`. Deberías ver los seis productos de prueba con sus fotos.

El frontend se conecta directamente a la API en `http://localhost:3000` por defecto. Si cambias `PORT` en `backend/.env`, define `VITE_API_URL` en la terminal del frontend antes de iniciarlo. Por ejemplo, si el backend usa el puerto `3001`, ejecuta estos comandos desde `frontend/`.

```powershell
$env:VITE_API_URL = 'http://localhost:3001'
npm run dev
```

El backend permite por CORS el origen `http://localhost:5173`. Si el frontend se abre en otro origen, como `http://localhost:5174`, configura `FRONTEND_URL` con ese origen en `backend/.env` y reinicia el backend.

## Datos de prueba

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | `admin@tato.com` | `admin123` |
| Cliente | `cliente@tato.com` | `cliente123` |

## Rutas de la API

Las rutas protegidas requieren el encabezado `Authorization: Bearer <token>`. Las rutas de administrador también requieren el rol `admin`.

| Método | Ruta | Acceso |
| --- | --- | --- |
| POST | `/auth/registro` | Público |
| POST | `/auth/login` | Público |
| GET | `/productos` | Público |
| GET | `/productos/:id` | Público |
| POST | `/productos` | Administrador |
| PUT | `/productos/:id` | Administrador |
| DELETE | `/productos/:id` | Administrador |
| POST | `/pedidos` | Cliente o administrador autenticado |
| GET | `/pedidos/mis-pedidos` | Cliente o administrador autenticado |
| GET | `/pedidos` | Administrador |
| PUT | `/pedidos/:id/estado` | Administrador |


## Integrantes del proyecto

- Andres Perez | Matrícula: `2025-2077`
- Jhan Bautista | Matrícula: `2025-2084`
- Asael Abreu | Matrícula: `2025-1982`

### Responsabilidades y aportes por integrante

- **Andres Perez** implementó el módulo de usuarios, desde el modelo hasta las rutas y los controladores de registro e inicio de sesión. Incorporó la autenticación con JWT y la autorización por roles de cliente y administrador. También configuró la conexión a MongoDB, creó el script `seed.js` para cargar usuarios y productos de prueba y añadió las imágenes de ejemplo del catálogo. Conectó dicha parte con el frontend.

- **Jhan Bautista** implementó el módulo de productos, incluidos el modelo, el controlador y las rutas para consultar, crear, editar y eliminar productos. Integró esas rutas con la aplicación Express y configuró Multer para gestionar la carga de imágenes del catálogo.

- **Asael Abreu** preparó la estructura MVC inicial del backend e implementó el módulo de pedidos, incluidos el modelo, el controlador y las rutas para crear pedidos, consultar el historial del cliente y actualizar estados desde el panel administrativo. También desarrolló parte del frontend con React y Vite, adaptó la interfaz a la identidad de Tato Market y conectó la autenticación, el catálogo, el carrito y el panel administrativo con la API.
