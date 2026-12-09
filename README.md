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

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/AsaelCodex/tienda-en-linea-AAJ.git
   cd tienda-en-linea-AAJ
    ```
2. **Configurar el Backend**
   ```
   cd backend
   npm install
   npm start
   ```

3. **Configurar e iniciar el Frontend**
    ```bash
    cd frontend
    npm install
    npm run dev
    ```

## Integrantes del proyecto

- Andres Perez | Matrícula: `2025-2077`
- Jhan Bautista | Matrícula: `2025-2084`
- Asael Abreu | Matrícula: `2025-1982`

### Area encargada a cada integrante

- Andres Perez:

Desarrolló el flujo completo de la gestion de los usuarios (Desde el modelo hasta las rutas), script de iniciacion (el `seed.js`) y parte de las preparaciones iniciales.

- Jhan Bautista:

Desarrolló el flujo completo de productos y el gestor de las imagenes.

- Asael Abreu:

Desarrolló el flujo completo de pedidos y la implementacion inicial del frontend y la otra parte de las preparaciones iniciales.