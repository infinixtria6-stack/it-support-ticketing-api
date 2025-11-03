// models/Comment.js

module.exports = (sequelize, DataTypes) => {
    // Pastikan models/index.js mengirim DataTypes sebagai argumen kedua,
    // ATAU mengirim objek Sequelize besar (agar bisa menggunakan Sequelize.DataTypes)
    
    const Comment = sequelize.define('Comment', {
        comment_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        isi: {
            type: DataTypes.TEXT,
            allowNull: false
        },
        // --- KOLOM FOREIGN KEY ---
        ticket_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        user_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
        },
        // --- END KOLOM FOREIGN KEY ---
    }, {
        tableName: 'comments',
        timestamps: true
    });

    Comment.associate = (models) => {
        // Relasi 1:M (Many-to-One): Satu Komentar dimiliki oleh Satu Tiket
        Comment.belongsTo(models.Ticket, {
            foreignKey: 'ticket_id', // JANGAN BIARKAN SEQUELIZE MEMILIH, gunakan kolom yang sudah Anda definisikan
            as: 'ticket',
            onDelete: 'CASCADE' 
        });

        // Relasi 1:M (Many-to-One): Satu Komentar dibuat oleh Satu User
        Comment.belongsTo(models.User, {
            foreignKey: 'user_id', // JANGAN BIARKAN SEQUELIZE MEMILIH, gunakan kolom yang sudah Anda definisikan
            as: 'commenter' 
        });
    };

    return Comment;
};