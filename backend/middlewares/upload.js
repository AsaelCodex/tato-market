const multer = require('multer')
const path = require('path')

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/')
    },
    filename: (req, file, cb) => {
        const nombreUnico = `${Date.now()}-${file.originalname.replace(/\s+/g, '-')}`
        cb(null, nombreUnico)
    }
})

const fileFilter = (req, file, cb) => {
    const tiposPermitidos = /jpeg|jpg|png|webp/
    const extValida = tiposPermitidos.test(path.extname(file.originalname).toLowerCase())
    const mimeValido = tiposPermitidos.test(file.mimetype)

    if (extValida && mimeValido) {
        cb(null, true)
    } else {
        cb(new Error('Solo se permiten imágenes (jpeg, jpg, png, webp)'))
    }
}

const upload = multer({ storage, fileFilter })

module.exports = upload