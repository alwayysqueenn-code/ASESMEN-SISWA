const express = require('express');
const session = require('express-session');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60
    }
}));

const authRoutes = require('./routes/authRoutes');
const siswaRoutes = require('./routes/siswaRoutes');
const petugasRoutes = require('./routes/petugasRoutes');

app.use('/', authRoutes);
app.use('/siswa', siswaRoutes);
app.use('/petugas', petugasRoutes);

app.get('/', (req, res) => {
    res.redirect('/login');
});

app.use((req, res) => {
    res.status(404).send('Halaman tidak ditemukan.');
});

app.use((err, req, res, next) => {
    console.error('ERROR APLIKASI:', err);
    res.status(500).send('Terjadi kesalahan pada server.');
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});