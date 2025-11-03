// controllers/userController.js

const db = require('../models');
const User = db.User;
const Sequelize = db.Sequelize; // Diperlukan untuk Op.in
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Fungsi pembantu untuk membuat JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// @desc    Register new user
// @route   POST /api/users
// @access  Public
const registerUser = async (req, res) => {
    const { nama, email, password, role } = req.body;

    if (!nama || !email || !password) {
        return res.status(400).json({ msg: 'Mohon lengkapi semua field.' });
    }

    try {
        // Cek jika user sudah ada
        const userExists = await User.findOne({ where: { email } });

        if (userExists) {
            return res.status(400).json({ msg: 'Pengguna dengan email ini sudah terdaftar.' });
        }

        // Hash Password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Buat User Baru
        const user = await User.create({
            nama,
            email,
            password: hashedPassword,
            role: role || 'Reporter', // Default role adalah Reporter
        });

        if (user) {
            res.status(201).json({
                user_id: user.user_id,
                nama: user.nama,
                email: user.email,
                role: user.role,
                token: generateToken(user.user_id),
            });
        } else {
            res.status(400).json({ msg: 'Data user tidak valid.' });
        }
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ msg: 'Gagal melakukan registrasi. Server Error.' });
    }
};

// @desc    Authenticate a user
// @route   POST /api/users/login
// @access  Public
const loginUser = async (req, res) => {
    const { email, password } = req.body;

    try {
        // Cek email user
        const user = await User.findOne({ where: { email } });

        // Cek user dan password
        if (user && (await bcrypt.compare(password, user.password))) {
            res.json({
                user_id: user.user_id,
                nama: user.nama,
                email: user.email,
                role: user.role,
                token: generateToken(user.user_id),
            });
        } else {
            res.status(401).json({ msg: 'Kredensial tidak valid.' });
        }
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ msg: 'Gagal melakukan login. Server Error.' });
    }
};

// @desc    Get list of all Technicians and Admins
// @route   GET /api/users/technicians
// @access  Private (Hanya untuk Admin/Technician yang meng-assign)
const getTechnicians = async (req, res) => {
    // 1. Otorisasi: Hanya Teknisi atau Admin yang boleh melihat daftar ini
    if (req.user.role !== 'Admin' && req.user.role !== 'Technician') {
        return res.status(403).json({ msg: 'Akses ditolak. Anda tidak memiliki izin untuk melihat daftar teknisi.' });
    }

    try {
        const technicians = await User.findAll({
            where: {
                role: {
                    [Sequelize.Op.in]: ['Technician', 'Admin'] // Mencari role 'Technician' ATAU 'Admin'
                }
            },
            attributes: ['user_id', 'nama', 'email', 'role'], // Hanya tampilkan data yang relevan
            order: [['nama', 'ASC']]
        });

        res.status(200).json(technicians);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ msg: 'Gagal mengambil daftar teknisi. Server Error.' });
    }
};


module.exports = {
    registerUser,
    loginUser,
    getTechnicians, // <-- Tambahkan export fungsi baru
};