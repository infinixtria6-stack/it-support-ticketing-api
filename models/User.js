// models/User.js

module.exports = (sequelize, DataTypes) => {
    const User = sequelize.define('User', {
        user_id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        nama: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        email: {
            type: DataTypes.STRING(255),
            allowNull: false,
            unique: true
        },
        password: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        role: {
            type: DataTypes.ENUM('Reporter', 'Technician', 'Admin'),
            defaultValue: 'Reporter'
        },
    }, {
        tableName: 'users',
        timestamps: true
    });

    // PENTING:
    // Fungsi associate ini KOSONG (atau dihapus) 
    // karena SEMUA asosiasi (Ticket, Comment) 
    // didefinisikan secara eksplisit di models/index.js untuk menghindari alias bentrok.
    User.associate = (models) => {
        // Relasi sudah didefinisikan di models/index.js.
        // Biarkan blok ini kosong untuk menghindari error alias ganda.
    };

    return User;
};