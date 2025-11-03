// config/db.js (Final & Sederhana)
const db = require('../models/index'); // <-- Impor objek db dari index

const connectDB = async () => {
    try {
        await db.sequelize.authenticate();
        console.log('Koneksi MySQL berhasil.');

        // Sinkronisasi Model ke Database (membuat tabel)
        await db.sequelize.sync({ alter: true });
        console.log('Semua model telah disinkronkan. Tabel User dan Ticket siap!');

    } catch (error) {
        console.error('❌ Gagal menghubungkan ke MySQL. Cek kredensial Anda.');
        process.exit(1);
    }
};

// Hanya export connectDB. sequelize bisa diakses via db.sequelize jika diperlukan
module.exports = { connectDB };