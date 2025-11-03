// models/Ticket.js

module.exports = (sequelize, DataTypes) => {
    const Ticket = sequelize.define('Ticket', {
        ticket_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        judul: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        deskripsi: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        status: {
            type: DataTypes.ENUM('New', 'Open', 'Closed'),
            defaultValue: 'New'
        },
        prioritas: {
            type: DataTypes.ENUM('Low', 'Medium', 'High'),
            defaultValue: 'Medium'
        },
        // Kolom Foreign Key (Wajib Sesuai index.js Anda)
        reporter_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        technician_id: {
            type: DataTypes.INTEGER,
            allowNull: true, // Bisa null jika belum di-assign
        },
    }, {
        tableName: 'tickets',
        timestamps: true
    });

    // PENTING:
    // Fungsi associate ini DIBUAT KOSONG agar tidak bentrok dengan relasi yang
    // didefinisikan secara eksplisit di models/index.js
    Ticket.associate = (models) => {
        // HAPUS SEMUA DEFINISI belongsTo User dan hasMany Comment di sini.
        // Biarkan index.js yang menjadi satu-satunya sumber kebenaran.
    };

    return Ticket; // Mengembalikan Model yang sudah didefinisikan
};