// server.js

const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors'); // Jika Anda menggunakan CORS
// const { errorHandler } = require('./middleware/errorMiddleware'); // Jika Anda menggunakan error handler
const db = require('./models'); // Import Sequelize DB setup

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json()); // Body parser untuk menerima raw JSON
app.use(express.urlencoded({ extended: false })); // Body parser untuk data form URL-encoded
app.use(cors()); // Gunakan CORS jika diperlukan

// Import Routes
const userRoutes = require('./routes/api/users');
const ticketRoutes = require('./routes/api/tickets');
const commentRoutes = require('./routes/api/comments'); // <-- RUTE KOMENTAR BARU

// Definisikan Routes
app.use('/api/users', userRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/comments', commentRoutes); // <-- PENTING: Integrasi rute Komentar

// Route Dasar (opsional)
app.get('/', (req, res) => {
    res.send('API IT Support Ticketing berjalan...');
});

// Sequelize Sync
// PENTING: Gunakan { force: true } hanya saat pengembangan (ini akan menghapus dan membuat ulang tabel)
db.sequelize.sync()
    .then(() => {
        console.log('Database synced successfully.');
        
        // Mulai Server setelah sync database berhasil
        app.listen(PORT, () => console.log(`Server berjalan di port ${PORT}`));
    })
    .catch((err) => {
        console.error('Failed to sync database:', err.message);
    });


// Gunakan Error Handler (opsional, jika Anda mengimplementasikannya)
// app.use(errorHandler);