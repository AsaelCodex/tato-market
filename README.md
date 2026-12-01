# Tienda en línea con panel de administración

* **Integrantes:**
    - Asael Abreu 
    - Andrés Perez
    - Jhan Carlos Bautista
* **Materia:** Programación Web
* **Sección:** 2026-C-3

## Descripción

Diseñar y construir una tienda en línea con un backend en Node.js (API REST con MVC, MongoDB y JWT) y
un frontend propio, donde los clientes puedan ver productos con su foto, armar un carrito y hacer
pedidos, y un administrador pueda gestionar productos y pedidos desde un panel.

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
   ```

3. **Configurar e iniciar el Frontend**
    ```bash
    cd frontend
    npm install
    npm run dev
    ```
