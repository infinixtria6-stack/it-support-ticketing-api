// controllers/commentController.js

const db = require('../models');
const Comment = db.Comment;
const Ticket = db.Ticket;

// @desc    Add a comment to a ticket
// @route   POST /api/comments
// @access  Private
const createComment = async (req, res) => {
    // Menggunakan 'isi' sesuai dengan nama kolom di database Anda
    const { ticket_id, isi } = req.body; 
    const userId = req.user.user_id;

    if (!ticket_id || !isi) { 
        return res.status(400).json({ msg: 'ID Tiket dan Isi Komentar diperlukan.' });
    }

    try {
        // 1. Cek apakah tiket ada
        const ticket = await Ticket.findByPk(ticket_id);
        if (!ticket) {
            return res.status(404).json({ msg: 'Tiket tidak ditemukan.' });
        }

        // 2. Otorisasi: Pastikan user punya akses ke tiket ini
        const isAuthorized = 
            req.user.role === 'Admin' || 
            req.user.role === 'Technician' || 
            ticket.reporter_id === userId;
            
        if (!isAuthorized) {
            return res.status(403).json({ msg: 'Akses ditolak. Anda tidak berhak berkomentar di tiket ini.' });
        }

        // 3. Buat Komentar
        const newComment = await Comment.create({
            isi, 
            ticket_id,
            user_id: userId,
        });

        // Tampilkan komentar yang baru dibuat dengan detail user (commenter)
        const createdComment = await Comment.findByPk(newComment.comment_id, {
            include: [{ model: db.User, as: 'commenter', attributes: ['user_id', 'nama', 'role'] }]
        });

        res.status(201).json(createdComment);

    } catch (error) {
        console.error("Error saat membuat komentar:", error.message);
        res.status(500).json({ msg: 'Gagal menambahkan komentar. Server Error.' });
    }
};


// @desc    Delete a comment
// @route   DELETE /api/comments/:id
// @access  Private (Admin atau Pembuat Komentar)
const deleteComment = async (req, res) => {
    const commentId = req.params.id;
    const userId = req.user.user_id;
    const userRole = req.user.role;

    try {
        // 1. Cari Komentar
        const comment = await Comment.findByPk(commentId);
        if (!comment) {
            return res.status(404).json({ msg: 'Komentar tidak ditemukan.' });
        }

        // 2. Otorisasi
        // Hanya Admin ATAU jika user_id sama dengan pembuat komentar
        const isAuthorized = userRole === 'Admin' || comment.user_id === userId;

        if (!isAuthorized) {
            return res.status(403).json({ msg: 'Akses ditolak. Anda tidak berhak menghapus komentar ini.' });
        }

        // 3. Hapus Komentar
        await Comment.destroy({
            where: { comment_id: commentId }
        });

        res.status(200).json({ msg: 'Komentar berhasil dihapus.' });

    } catch (error) {
        console.error("Error saat menghapus komentar:", error.message);
        res.status(500).json({ msg: 'Gagal menghapus komentar. Server Error.' });
    }
};


module.exports = {
    createComment,
    deleteComment, // <-- EXPORT BARU
};