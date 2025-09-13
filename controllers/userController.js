const db = require("../db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET;

exports.registerUser = (req, res) => {
  const { email, password, full_name, phone_number, role } = req.body;
  const hashedPassword = bcrypt.hashSync(password, 10);

  db.query(
    "INSERT INTO users (email, password, full_name, phone_number, role) VALUES (?, ?, ?, ?, ?)",
    [email, hashedPassword, full_name, phone_number, role],
    (err, result) => {
      if (err) return res.status(500).json({ message: err.message });
      res.json({ message: "User registered", userId: result.insertId });
    }
  );
};

exports.loginUser = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email dan password wajib diisi." });
  }
  db.query("SELECT * FROM users WHERE email = ?", [email], (err, results) => {
    if (err) return res.status(500).json({ message: err.message });
    if (results.length === 0)
      return res.status(404).json({ message: "User tidak ditemukan." });

    const user = results[0];
    const isPasswordValid = bcrypt.compareSync(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ message: "Password salah." });
    }
    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, {
      expiresIn: "1h",
    });
    res.json({
      message: "Login berhasil",
      userId: user.id,
      role: user.role,
      token: token,
    });
  });
};
