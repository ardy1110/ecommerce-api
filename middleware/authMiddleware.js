const jwt = require("jsonwebtoken");

// Secret key harus sama dengan yang di userController.js
const JWT_SECRET = process.env.JWT_SECRET; // <--- GANTI DENGAN KUNCI YANG SAMA!

const authenticateToken = (req, res, next) => {
  // Ambil token dari header Authorization
  // Format: Bearer TOKEN_ANDA
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Ambil token setelah 'Bearer '

  if (token == null) {
    return res
      .status(401)
      .json({ message: "Akses ditolak: Token tidak ditemukan." }); // Tidak ada token
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res
        .status(403)
        .json({ message: "Akses ditolak: Token tidak valid atau kadaluarsa." }); // Token tidak valid
    }
    req.user = user; // Menyimpan payload user dari token ke objek request
    next(); // Lanjutkan ke route handler berikutnya
  });
};

// Middleware untuk memeriksa role pengguna
const authorizeRoles = (roles) => {
  // roles bisa berupa array, misal: ['buyer', 'seller']
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ message: "Akses ditolak: Anda tidak memiliki izin." });
    }
    next();
  };
};

module.exports = { authenticateToken, authorizeRoles };
