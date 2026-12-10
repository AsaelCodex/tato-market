const mongoose = require('mongoose')

const conectarDB = async () => {
    const { MONGODB_URI: uri, MONGODB_USERNAME: user, MONGODB_PASSWORD: pass } = process.env
    if (!uri) {
        throw new Error('Configura MONGODB_URI en backend/.env.')
    }

    const uriIncluyeUsuario = /^mongodb(?:\+srv)?:\/\/[^/?#]+@/.test(uri)
    const opciones = user && pass && !uriIncluyeUsuario ? { user, pass } : {}
    await mongoose.connect(uri, opciones)
    console.log('Conexión con MongoDB exitosa.')
}

module.exports = {
    conectarDB
}
