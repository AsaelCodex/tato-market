// ============================================================
// Proyecto final.
// ============================================================

require('dotenv').config()

// Importaciones
const express = require('express')
const app = express()
const {conectarDB} = require('./config/db')
const directorioUploads = require('./config/uploads')
const productosRoutes = require('./routes/productoRoute')

// Implementaciones de las rutas
app.use(express.json())
app.use('/auth', require('./routes/authRoutes'))
app.use('/uploads', express.static(directorioUploads))
app.use('/productos', productosRoutes)
app.use('/pedidos', require('./routes/pedidoRoutes'))

// Controlamos el error al no encontrar la ruta
app.use((req, res) => {
    res.status(404).json({mensaje: "La ruta que intentaste utilizar no existe."})
})

// Orquestamos la conexion a la base de datos
conectarDB().then(() => {

    app.listen(3000, () => {
        console.log('Servidor corriendo en http://localhost:3000')
    })
    
})
