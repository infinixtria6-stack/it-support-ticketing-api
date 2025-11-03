// models/index.js (Final, Terstruktur, dan Terkoreksi)

const { Sequelize, DataTypes } = require('sequelize'); 
const dotenv = require('dotenv');

dotenv.config();

// Definisikan objek koneksi Sequelize
const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        dialect: 'mysql',
        logging: false,
    }
);

const db = {};

// 1. MUAT SEMUA MODEL DAN TAMBAHKAN KE OBJEK db
db.User = require('./User')(sequelize, DataTypes);
db.Ticket = require('./Ticket')(sequelize, DataTypes);
db.Comment = require('./Comment')(sequelize, DataTypes); 
// Catatan: Asosiasi di file User.js, Ticket.js, Comment.js harus KOSONG

// 2. TENTUKAN SEMUA RELASI (Eksplisit di sini untuk menghindari konflik alias)
// Relasi User <-> Ticket
db.User.hasMany(db.Ticket, {
    foreignKey: 'reporter_id',
    as: 'reported_tickets'
});
db.Ticket.belongsTo(db.User, {
    foreignKey: 'reporter_id',
    as: 'reporter'
});

db.User.hasMany(db.Ticket, {
    foreignKey: 'technician_id',
    as: 'assigned_tickets'
});
db.Ticket.belongsTo(db.User, {
    foreignKey: 'technician_id',
    as: 'technician'
});

// Relasi Ticket <-> Comment 
db.Ticket.hasMany(db.Comment, {
    foreignKey: 'ticket_id',
    as: 'comments' 
});
db.Comment.belongsTo(db.Ticket, {
    foreignKey: 'ticket_id',
    as: 'ticket' 
});

// Relasi Comment <-> User (Siapa yang membuat Komentar)
db.Comment.belongsTo(db.User, {
    foreignKey: 'user_id',
    as: 'commenter' // WAJIB: Sesuai dengan yang digunakan di controller
});


// 3. EXPORT
db.sequelize = sequelize;
db.Sequelize = Sequelize; // WAJIB: Untuk menggunakan Op.not di controller

module.exports = db;