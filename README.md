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
proyecto-final/
├── backend/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   ├── seed-images/
│   ├── uploads/
│   ├── app.js
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── public/
│   ├── src/
│   └── index.html
│   ├── package.json
│   └── package-lock.json
└── README.md
```

## Instalación y Ejecución Local

Existen dos formas de obtener el proyecto:

- **Descargar el comprimido desde el repositorio:**
   
   Descomprimir en el directorio deseado, y dentro de ese mismo directorio abrir una ventana de la terminal (powershell o el que quieras).
   Luego ejecuta:

   ```bash
   cd tato-market
    ```

- **Clonar el repositorio:**

    Abre una terminal en la carpeta donde guardaras el proyecto.
    Luego ejecuta:

   ```bash
   git clone https://github.com/AsaelCodex/tato-market.git
   cd tato-market
    ```

1. **Configurar el Backend**
   ```
   cd backend
   npm install
   npm start
   ```

2. **Configurar e iniciar el Frontend**
    ```bash
    cd frontend
    npm install
    npm run dev
    ```

## Datos de prueba

Ejecuta `npm run seed` desde `backend` para reiniciar los productos, usuarios y pedidos de la base configurada en `MONGODB_URI`. El script restaura las imágenes de `backend/seed-images` en `backend/uploads/seed-images` y elimina las demás imágenes de `backend/uploads`.

Si una base existente ya tiene productos de prueba y quieres conservar sus datos, copia las imágenes de `backend/seed-images` a `backend/uploads/seed-images`.

## Integrantes del proyecto

- Andres Perez | Matrícula: `2025-2077`
- Jhan Bautista | Matrícula: `2025-2084`
- Asael Abreu | Matrícula: `2025-1982`

### Responsabilidades y aportes por integrante

- **Andrés Pérez** implementó el módulo de usuarios, desde el modelo hasta las rutas y los controladores de registro e inicio de sesión. Incorporó la autenticación con JWT y la autorización por roles de cliente y administrador. También configuró la conexión a MongoDB, creó el script `seed.js` para cargar usuarios y productos de prueba y añadió las imágenes de ejemplo del catálogo. Conectó dicha parte con el frontend.

- **Jhan Bautista** implementó el módulo de productos, incluidos el modelo, el controlador y las rutas para consultar, crear, editar y eliminar productos. Integró esas rutas con la aplicación Express y configuró Multer para gestionar la carga de imágenes del catálogo.

- **Asael Abreu** preparó la estructura MVC inicial del backend e implementó el módulo de pedidos, incluidos el modelo, el controlador y las rutas para crear pedidos, consultar el historial del cliente y actualizar estados desde el panel administrativo. También desarrolló parte del frontend con React y Vite, adaptó la interfaz a la identidad de Tato Market y conectó la autenticación, el catálogo, el carrito y el panel administrativo con la API.
