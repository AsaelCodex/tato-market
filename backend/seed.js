require('dotenv').config()
const fs = require('node:fs/promises')
const path = require('node:path')
const mongoose = require('mongoose')
const { conectarDB } = require('./config/db')
const directorioUploads = require('./config/uploads')
const Producto = require('./models/Producto')
const Usuario = require('./models/Usuario')
const Pedido = require('./models/Pedido')

const directorioImagenesSeed = path.join(directorioUploads, 'seed-images')

const productos = [ // Bloque de creacion de los productos
    {
        nombre: 'Mouse inalambrico', descripcion: 'Mouse optico con 6 botones',
        precio: 850,
        categoria: 'accesorios',
        stock: 20,
        imagen: './uploads/seed-images/mouse.jpg'
    },
    {
        nombre: 'Teclado mecánico Razer Huntsman Mini',
        descripcion: 'Teclado compacto con retroiluminación RGB (Overprice btw)',
        precio: 2450,
        categoria: 'accesorios',
        stock: 15,
        imagen: './uploads/seed-images/teclado-mecanico.jpg'
    },
    {
        nombre: 'Audífonos Bluetooth',
        descripcion: 'Audífonos inalámbricos con micrófono integrado',
        precio: 1800,
        categoria: 'audio',
        stock: 12,
        imagen: './uploads/seed-images/audifonos-bluetooth.jpg'
    },
    {
        nombre: 'Webcam Full HD',
        descripcion: 'Cámara USB de 1080p con micrófono integrado',
        precio: 1650,
        categoria: 'accesorios',
        stock: 8,
        imagen: './uploads/seed-images/webcam-full-hd.jpg'
    },
    {
        nombre: 'Bocina portátil',
        descripcion: 'Bocina Bluetooth con batería recargable',
        precio: 2100,
        categoria: 'audio',
        stock: 10,
        imagen: './uploads/seed-images/bocina-portatil.jpg'
    },
    {
        nombre: 'Memoria USB de 64 GB',
        descripcion: 'Memoria USB 3.2 con carcasa de plastico.',
        precio: 650,
        categoria: 'almacenamiento',
        stock: 25,
        imagen: './uploads/seed-images/memoria-usb-64gb.jpg'
    }
]

const imagenesSeed = new Set(productos.map(producto => path.join(__dirname, producto.imagen)))

const verificarImagenesSeed = async () => {
    for (const directorio of [directorioUploads, directorioImagenesSeed]) {
        if (path.relative(directorio, await fs.realpath(directorio)) !== '') {
            throw new Error(`El directorio de imágenes no puede ser un enlace: ${directorio}`)
        }
    }

    const archivos = await fs.readdir(directorioImagenesSeed, { withFileTypes: true })
    for (const imagen of imagenesSeed) {
        const nombre = path.basename(imagen)
        if (!archivos.some(archivo => archivo.name === nombre && archivo.isFile())) {
            throw new Error(`Falta la imagen de prueba ${nombre}`)
        }
    }
}

const limpiarImagenes = async (directorio) => {
    const archivos = await fs.readdir(directorio, { withFileTypes: true })

    for (const archivo of archivos) {
        const ruta = path.join(directorio, archivo.name)
        if (archivo.isDirectory()) {
            await limpiarImagenes(ruta)
            continue
        }

        if (imagenesSeed.has(ruta)) continue

        const extension = path.extname(archivo.name)
        const esImagen = /jpeg|jpg|png|webp|^\.(avif|bmp|gif|heic|heif|ico|svg|tiff?)$/i.test(extension)
        if (esImagen && (archivo.isFile() || archivo.isSymbolicLink())) {
            await fs.rm(ruta, { force: true })
        }
    }
}

const sembrar = async () => {
    try {
        await verificarImagenesSeed()
        await conectarDB()
        
        // Bloque de eliminacion
        await Producto.deleteMany({})
        await Usuario.deleteMany({})
        await Pedido.deleteMany({})

        // Bloque de creacion de los usuarios (Admin y Cliente)
        await Producto.insertMany(productos)
        await Usuario.create({
            nombre: 'Administrador',
            email: 'admin@tato.com',
            password: 'admin123',
            rol: 'admin'
        })
        
        await Usuario.create({
            nombre: 'ClientePrueba',
            email: 'cliente@tato.com',
            password: 'cliente123',
            rol: 'cliente'
        })

        await limpiarImagenes(directorioUploads)
        console.log('Datos de prueba creados')
    } catch (error) {

        console.error('Error al sembrar los datos:', error)
        process.exitCode = 1

    } finally {

        await mongoose.disconnect()

    }
}

sembrar()
