const mongoose = require('mongoose')

const conectarDB = async () => {

    if (!process.env.MONGODB_URI) {
        throw new Error('Configura MONGODB_URI en backend/.env.')
    }

    await mongoose.connect(process.env.MONGODB_URI)
    console.log('Conexión con MongoDB exitosa.')
}

module.exports = {
    conectarDB
}
