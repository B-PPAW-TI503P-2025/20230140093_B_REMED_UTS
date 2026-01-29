const express = require('express');
const sequelize = require('./config/database');
const Book = require('./models/book');
const BorrowLog = require('./models/borrowLog');

const app = express();
app.use(express.json());

// --- 1. MIDDLEWARE SIMULASI AUTH ---
const checkRole = (requiredRole) => {
    return (req, res, next) => {
        const userRole = req.headers['x-user-role'];
        
        if (!userRole) {
            return res.status(401).json({ message: 'Akses ditolak: Role tidak ditemukan di Header' });
        }
        
        if (userRole !== requiredRole) {
            return res.status(403).json({ message: `Akses ditolak: Hanya ${requiredRole} yang boleh akses ini` });
        }
        
        next();
    };
};

// --- 2. PUBLIC ROUTES ---
// GET Semua Buku
app.get('/api/books', async (req, res) => {
    try {
        const books = await Book.findAll();
        res.json(books);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// GET Detail Buku
app.get('/api/books/:id', async (req, res) => {
    try {
        const book = await Book.findByPk(req.params.id);
        if (!book) return res.status(404).json({ message: 'Buku tidak ditemukan' });
        res.json(book);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// --- 3. ADMIN ROUTES (x-user-role: admin) ---
// Tambah Buku
app.post('/api/books', checkRole('admin'), async (req, res) => {
    try {
        const { title, author, stock } = req.body;
        // Validasi sederhana sesuai soal
        if (!title || !author) {
            return res.status(400).json({ message: 'Judul dan Penulis wajib diisi' });
        }
        
        const newBook = await Book.create({ title, author, stock });
        res.status(201).json({ message: 'Buku berhasil ditambahkan', data: newBook });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update Buku
app.put('/api/books/:id', checkRole('admin'), async (req, res) => {
    try {
        const book = await Book.findByPk(req.params.id);
        if (!book) return res.status(404).json({ message: 'Buku tidak ditemukan' });

        await book.update(req.body);
        res.json({ message: 'Buku berhasil diupdate', data: book });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Hapus Buku
app.delete('/api/books/:id', checkRole('admin'), async (req, res) => {
    try {
        const book = await Book.findByPk(req.params.id);
        if (!book) return res.status(404).json({ message: 'Buku tidak ditemukan' });

        await book.destroy();
        res.json({ message: 'Buku berhasil dihapus' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// --- 4. USER ROUTES (x-user-role: user) ---
// Pinjam Buku (Simpan Lokasi)
app.post('/api/borrow', checkRole('user'), async (req, res) => {
    const t = await sequelize.transaction(); // Gunakan transaksi agar aman
    try {
        const userId = req.headers['x-user-id']; // ID User dari header
        const { bookId, latitude, longitude } = req.body;

        if (!userId) return res.status(400).json({ message: 'Header x-user-id wajib disertakan' });
        if (!bookId || !latitude || !longitude) return res.status(400).json({ message: 'Data tidak lengkap' });

        // Cek Buku & Stok
        const book = await Book.findByPk(bookId, { transaction: t });
        if (!book) {
            await t.rollback();
            return res.status(404).json({ message: 'Buku tidak ditemukan' });
        }

        if (book.stock < 1) {
            await t.rollback();
            return res.status(400).json({ message: 'Stok buku habis' });
        }

        // Kurangi Stok
        book.stock -= 1;
        await book.save({ transaction: t });

        // Catat Log Peminjaman + Lokasi
        const log = await BorrowLog.create({
            userId,
            bookId,
            latitude,
            longitude
        }, { transaction: t });

        await t.commit();
        res.status(201).json({ message: 'Peminjaman berhasil dicatat', data: log });

    } catch (error) {
        await t.rollback();
        res.status(500).json({ error: error.message });
    }
});

// --- INIT SERVER ---
const PORT = 3000;
// sync({ force: false }) akan membuat tabel otomatis jika belum ada
sequelize.sync({ force: false }).then(() => {
    console.log('Database terhubung & Tabel siap.');
    app.listen(PORT, () => {
        console.log(`Server berjalan di http://localhost:${PORT}`);
    });
}).catch(err => console.log('Gagal konek database:', err));