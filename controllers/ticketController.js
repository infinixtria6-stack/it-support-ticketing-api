// controllers/ticketController.js

const db = require('../models');
const Ticket = db.Ticket;
const User = db.User;
const Comment = db.Comment; 
const Sequelize = db.Sequelize; 

// Fungsi pembantu untuk Eager Loading (Memuat relasi)
const ticketIncludeOptions = {
    include: [
        {
            model: User,
            as: 'reporter', 
            attributes: ['user_id', 'nama', 'email', 'role']
        },
        {
            model: User,
            as: 'technician', 
            attributes: ['user_id', 'nama', 'email', 'role']
        },
        {
            model: Comment,
            as: 'comments', 
            include: [
                {
                    model: User,
                    as: 'commenter', 
                    attributes: ['user_id', 'nama', 'role']
                }
            ],
            order: [['createdAt', 'ASC']] 
        }
    ]
};


// @desc    Get all tickets (Filtered by Role and Query Params)
// @route   GET /api/tickets?status=X&assigned=Y
// @access  Private
const getTickets = async (req, res) => {
    const userId = req.user.user_id;
    const userRole = req.user.role; 

    const { status, assigned } = req.query; 

    let whereCondition = {}; 

    // Logika Otorisasi: Reporter hanya melihat miliknya.
    if (userRole === 'Reporter') {
        whereCondition = { reporter_id: userId };
    } 

    // Logika Filtering Tambahan (Hanya berlaku untuk Teknisi/Admin):
    if (userRole === 'Technician' || userRole === 'Admin') {
        if (status) {
            whereCondition.status = status; 
        }

        if (assigned === 'false' || assigned === 'no') {
            whereCondition.technician_id = null;
        } else if (assigned === 'true' || assigned === 'yes') {
            whereCondition.technician_id = { [Sequelize.Op.not]: null };
        }
    }


    try {
        const tickets = await Ticket.findAll({
            where: whereCondition, 
            order: [['createdAt', 'DESC']]
        });

        res.status(200).json(tickets);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ msg: 'Gagal mengambil tiket. Server Error.' });
    }
};

// @desc    Get tickets specifically assigned to the logged-in Technician
// @route   GET /api/tickets/assigned/me
// @access  Private (Hanya Technician dan Admin yang relevan)
const getAssignedTickets = async (req, res) => {
    const userId = req.user.user_id;
    const userRole = req.user.role; 

    // Otorisasi: Hanya Teknisi dan Admin yang boleh menggunakan endpoint ini
    if (userRole !== 'Technician' && userRole !== 'Admin') {
        return res.status(403).json({ msg: 'Akses ditolak. Endpoint ini hanya untuk Teknisi atau Admin.' });
    }

    try {
        const tickets = await Ticket.findAll({
            where: { 
                technician_id: userId // Filter WAJIB: Hanya yang di-assign ke user ini
            }, 
            order: [['createdAt', 'DESC']]
        });

        res.status(200).json(tickets);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ msg: 'Gagal mengambil tiket yang di-assign. Server Error.' });
    }
};


// @desc    Get single ticket with all relations
// @route   GET /api/tickets/:id
// @access  Private
const getTicket = async (req, res) => {
    const ticketId = req.params.id;

    try {
        const ticket = await Ticket.findByPk(ticketId, ticketIncludeOptions);

        if (!ticket) {
            return res.status(404).json({ msg: 'Tiket tidak ditemukan' });
        }

        // Cek otorisasi
        const isAuthorized = 
            req.user.role === 'Admin' || 
            req.user.role === 'Technician' || 
            ticket.reporter_id === req.user.user_id;

        if (!isAuthorized) {
            return res.status(403).json({ msg: 'Akses ditolak. Anda tidak memiliki izin untuk melihat tiket ini.' });
        }
        
        res.status(200).json(ticket);
    } catch (error) {
        console.error(error.message);
        res.status(500).json({ msg: 'Gagal mengambil data tiket. Server Error.' });
    }
};

// @desc    Create new ticket
// @route   POST /api/tickets
// @access  Private (Hanya Reporter)
const createTicket = async (req, res) => {
    const { judul, deskripsi, prioritas } = req.body;
    const reporterId = req.user.user_id;

    if (!judul || !deskripsi) {
        return res.status(400).json({ msg: 'Mohon lengkapi Judul dan Deskripsi.' });
    }

    try {
        const newTicket = await Ticket.create({
            judul,
            deskripsi,
            prioritas: prioritas || 'Medium',
            reporter_id: reporterId,
            status: 'New'
        });

        const createdTicket = await Ticket.findByPk(newTicket.ticket_id, ticketIncludeOptions);

        res.status(201).json(createdTicket);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ msg: 'Gagal membuat tiket. Server Error.' });
    }
};

// @desc    Update ticket
// @route   PUT /api/tickets/:id
// @access  Private (Hanya Teknisi/Admin)
const updateTicket = async (req, res) => {
    const ticketId = req.params.id;
    const { status, prioritas, technician_id } = req.body; 

    if (req.user.role !== 'Admin' && req.user.role !== 'Technician') {
        return res.status(403).json({ msg: 'Akses ditolak. Hanya Admin dan Teknisi yang dapat memperbarui tiket.' });
    }

    try {
        const [updated] = await Ticket.update({
            status,
            prioritas,
            technician_id: technician_id || (req.user.role === 'Technician' ? req.user.user_id : null)
        }, {
            where: { ticket_id: ticketId }
        });

        if (updated) {
            const updatedTicket = await Ticket.findByPk(ticketId, ticketIncludeOptions);
            res.status(200).json(updatedTicket);
        } else {
            res.status(404).json({ msg: 'Tiket tidak ditemukan atau tidak ada perubahan data.' });
        }

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ msg: 'Gagal memperbarui tiket. Server Error.' });
    }
};

// @desc    Delete ticket
// @route   DELETE /api/tickets/:id
// @access  Private (Hanya Admin/Teknisi)
const deleteTicket = async (req, res) => {
    const ticketId = req.params.id;

    if (req.user.role !== 'Admin' && req.user.role !== 'Technician') {
        return res.status(403).json({ msg: 'Akses ditolak. Hanya Admin dan Teknisi yang dapat menghapus tiket secara permanen.' });
    }

    try {
        const deleted = await Ticket.destroy({
            where: { ticket_id: ticketId }
        });

        if (deleted) {
            res.status(200).json({ msg: 'Tiket berhasil dihapus.' });
        } else {
            res.status(404).json({ msg: 'Tiket tidak ditemukan.' });
        }

    } catch (error) {
        console.error(error.message);
        res.status(500).json({ msg: 'Gagal menghapus tiket. Server Error.' });
    }
};


module.exports = {
    getTickets,
    getTicket,
    getAssignedTickets, 
    createTicket,
    updateTicket,
    deleteTicket,
};