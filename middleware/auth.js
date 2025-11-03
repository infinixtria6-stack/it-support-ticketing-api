// middleware/auth.js

const jwt = require('jsonwebtoken');
const db = require('../models');
const User = db.User; 

// Definisikan fungsi middleware dan beri nama 'protect'
const protect = async (req, res, next) => { 
    let token;

    // 1. Ambil token dari header 
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    } else if (req.header('x-auth-token')) {
        token = req.header('x-auth-token');
    }

    // 2. Cek jika tidak ada token
    if (!token) {
        return res.status(401).json({ msg: 'Tidak ada token, otorisasi ditolak.' });
    }

    try {
        // 3. Verifikasi token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // 4. Ambil user dari database
        const user = await User.findByPk(decoded.id, {
            attributes: { exclude: ['password'] }
        });

        // 5. Cek jika user tidak ditemukan
        if (!user) {
            return res.status(401).json({ msg: 'Token tidak valid, pengguna tidak ditemukan.' });
        }
        
        // 6. Tambahkan user ke objek request
        req.user = user; 
        
        next(); // Lanjutkan ke Controller
        
    } catch (err) {
        // Token tidak valid (expired, diubah, dll.)
        console.error(err.message);
        res.status(401).json({ msg: 'Token tidak valid.' });
    }
};

// Gunakan Named Export agar bisa di-import menggunakan destructuring ({ protect })
module.exports = {
    protect 
};