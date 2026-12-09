require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt = require('bcryptjs')
const Producto = require('./models/Producto')
const Usuario = require('./models/Usuario')
const Pedido = require('./models/Pedido')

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
        descripcion: 'Memoria USB 3.0 con carcasa metálica',
        precio: 650,
        categoria: 'almacenamiento',
        stock: 25,
        imagen: './uploads/seed-images/memoria-usb-64gb.jpg'
    }
]

const sembrar = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI)
        
        // Bloque de eliminacion
        await Producto.deleteMany({})
        await Usuario.deleteMany({})
        await Pedido.deleteMany({})

        // Bloque de creacion de los usuarios (Admin y Cliente)
        await Producto.insertMany(productos)
        await Usuario.create({
            nombre: 'Administrador',
            email: 'admin@tato.com',
            password: await bcrypt.hash('admin123', 10),
            rol: 'admin'
        })
        
        await Usuario.create({
            nombre: 'ClientePrueba',
            email: 'cliente@tato.com',
            password: await bcrypt.hash('cliente123', 10),
            rol: 'admin'
        })

        console.log('Datos de prueba creados')
    } catch (error) {

        console.error('Error al sembrar los datos:', error)

    } finally {

        await mongoose.disconnect()

    }
}

sembrar()