// ============================================================
// Proyecto final.
// ============================================================

require('dotenv').config()

// Importaciones
const express = require('express')
const cors = require('cors')
const app = express()
const {conectarDB} = require('./config/db')
const directorioUploads = require('./config/uploads')
const productosRoutes = require('./routes/productoRoute')

// Implementaciones de las rutas
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173' }))
app.use(express.json())
app.use('/auth', require('./routes/authRoutes'))
app.use('/uploads', express.static(directorioUploads))
app.use('/productos', productosRoutes)
app.use('/pedidos', require('./routes/pedidoRoutes'))

// Controlamos el error al no encontrar la ruta
app.use((req, res) => {
    res.status(404).json({mensaje: "La ruta que intentaste utilizar no existe."})
})

const puerto = Number(process.env.PORT || 3000)

conectarDB()
    .then(() => {
        app.listen(puerto, () => {
            console.log(`Servidor corriendo en http://localhost:${puerto}`)
        })
    })
    .catch((error) => {
        console.error('No se pudo conectar a MongoDB:', error.message)
        process.exitCode = 1
    })
