const db = require("../db");

exports.getAllProducts = (req, res) => {
  db.query("SELECT * FROM products", (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
};

exports.getAllProductsById = (req, res) => {
  const productId = req.params.productId;

  if (!productId === 0) {
    return res.status(400).json({ message: "Product ID wajib disertakan." });
  }

  db.query(
    "SELECT id, name, description, price, stock, image_url, seller_id, created_at FROM products WHERE id = ?",
    [productId],
    (err, results) => {
      if (err) {
        console.log(err.message);
        return res.status(500).json({
          message: "Terjadi kesalahan server saat mengambil detail produk.",
        });
      }
      if (results.length === 0) {
        return res.status(404).json({ message: "Product tidak di temukan." });
      }
      res.status(200).json(results);
    }
  );
};

exports.addProduct = (req, res) => {
  const seller_id = req.user.userId;
  const { name, desc, price, stock, img_url } = req.body;

  if (!name || !desc || !price || !stock) {
    return res.status(400).json({
      message: "Nama, deskripsi, harga, dan stok produk wajib diisi.",
    });
  }

  if (price <= 0 || stock < 0) {
    return res
      .status(400)
      .json({ message: "Harga harus positif dan stok tidak boleh negatif." });
  }

  db.query(
    "INSERT INTO products (seller_id, name, description, price, stock, image_url) VALUES (?, ?, ?, ?, ?, ?)",
    [seller_id, name, desc, price, stock, img_url],
    (err) => {
      if (err) {
        console.log("Gagal tambah product:", err.message);
        return res.status(500).json({ message: "Terjadi kesalahan server" });
      }
      return res.status(201).json({ message: "Berhasil add Product" });
    }
  );
};

exports.updateProduct = (req, res) => {
  const seller_id = req.user.userId;
  const productId = req.params.productId;
  const { name, desc, price, stock, img_url } = req.body;

  if (!name || !desc || !price || !stock || !img_url) {
    return res.status(500).json({
      message: "Nama, deskripsi, harga, dan stok produk wajib diisi.",
    });
  }

  if (price <= 0 || stock < 0) {
    return res
      .status(400)
      .json({ message: "Harga harus positif dan stok tidak boleh negatif." });
  }

  db.query(
    "SELECT seller_id FROM products WHERE id = ?",
    [productId],
    (err, results) => {
      if (err) {
        console.error("Error saat mengambil data produk:", err.message);
        return res
          .status(500)
          .json({ message: "Terjadi kesalahan server saat mengambil produk." });
      }
      if (results.length === 0) {
        return res.status(404).json({ message: "Produk tidak ditemukan." });
      }
      if (results[0].seller_id == !seller_id) {
        return res
          .status(403)
          .json({ message: "Anda bukan pemilik produck ini, akses ditolak" });
      }
    }
  );

  db.query(
    "UPDATE products SET name = ?, description = ?, price = ?, stock = ?, image_url = ? WHERE id = ?",
    [name, desc, price, stock, img_url, productId],
    (err2) => {
      if (err2) {
        console.error("Error saat memperbarui produk:", err2.message);
        return res.status(500).json({
          message: "Terjadi kesalahan server saat memperbarui produk.",
        });
      }
      res.status(200).json({ message: "Produk berhasil diperbarui!" });
    }
  );
};

exports.deleteProduct = (req, res) => {
  const seller_id = req.user.userId;
  const productId = req.params.productId;

  if (!productId) {
    return res.status(400).json({ message: "sertakan id product" });
  }

  db.query(
    "SELECT seller_id FROM products WHERE id = ?",
    [productId],
    (err, results) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "Terjadi kesalahan saat mengambil product" });
      }
      if (results.length === 0) {
        return res.status(404).json({ message: "Product tidak di temukan" });
      }
      if (results[0].seller_id !== seller_id) {
        return res
          .status(403)
          .json({ message: "Akses ditolak, Product ini bukan milik anda" });
      }
      db.query(
        "DELETE FROM products WHERE id = ? ",
        [productId],
        (err2, results) => {
          if (err2) {
            res.status(500).json({
              message: "Terjadi kesalahan server saat menghapus produk.",
            });
          }
          if (results.affectedRows === 0) {
            return res.status(404).json({ message: "Produk tidak ditemukan." });
          }
          return res.status(200).json({ message: "Produk berhasil dihapus!" });
        }
      );
    }
  );
};
