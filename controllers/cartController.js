// controllers/cartController.js

const db = require("../db");

// Menambahkan produk ke keranjang (tanpa async/await, pakai callback)
exports.addItemToCart = (req, res) => {
  console.log("req.user in Cart Controller (before getting userId):", req.user);
  const user_id = req.user.userId;
  console.log("User ID from token:", user_id);
  const { product_id, quantity } = req.body;
  console.log("Product ID from body:", product_id);
  console.log("Quantity from body:", quantity);

  if (!user_id || !product_id) {
    return res
      .status(400)
      .json({ message: "User ID dan Product ID wajib diisi." });
  }

  const qty = quantity > 0 ? quantity : 1;

  db.query(
    "SELECT id, quantity FROM carts WHERE user_id = ? AND product_id = ?",
    [user_id, product_id],
    (err, results) => {
      if (err) {
        console.error("Error saat cek cart:", err.message);
        return res.status(500).json({ message: "Terjadi kesalahan server." });
      }

      if (results.length > 0) {
        const newQuantity = results[0].quantity + qty;

        db.query(
          "UPDATE carts SET quantity = ? WHERE id = ?",
          [newQuantity, results[0].id],
          (err2) => {
            if (err2) {
              console.error("Error saat update cart:", err2.message);
              return res
                .status(500)
                .json({ message: "Terjadi kesalahan server." });
            }
            res.status(200).json({
              message: "Kuantitas produk diperbarui.",
              quantity: newQuantity,
            });
          }
        );
      } else {
        db.query(
          "INSERT INTO carts (user_id, product_id, quantity) VALUES (?, ?, ?)",
          [user_id, product_id, qty],
          (err3) => {
            if (err3) {
              console.error("Error saat insert cart:", err3.message);
              return res
                .status(500)
                .json({ message: "Terjadi kesalahan server." });
            }
            res.status(201).json({
              message: "Produk ditambahkan ke keranjang.",
              quantity: qty,
            });
          }
        );
      }
    }
  );
};

// Mendapatkan semua item di keranjang
exports.getCartItems = (req, res) => {
  const user_id = req.user.userId;

  if (!user_id) {
    return res.status(400).json({ message: "User ID wajib disertakan." });
  }

  const query = `
        SELECT 
            c.id AS cart_item_id, 
            c.product_id, 
            c.quantity, 
            p.name, 
            p.price, 
            p.image_url,
            p.stock,
            (c.quantity * p.price) AS subtotal
        FROM carts c
        JOIN products p ON c.product_id = p.id
        WHERE c.user_id = ?`;

  db.query(query, [user_id], (err, results) => {
    if (err) {
      console.error("Error saat ambil cart:", err.message);
      return res.status(500).json({ message: "Terjadi kesalahan server." });
    }
    res.status(200).json(results);
  });
};

exports.updateCartItem = (req, res) => {
  const user_id = req.user.userId;
  const product_id = req.params.productId;
  const { quantity } = req.body;

  if (!user_id || !product_id || quantity == null) {
    return res
      .status(400)
      .json({ message: "User ID, Product ID, dan quantity wajib diisi." });
  }

  db.query(
    "SELECT id FROM carts WHERE user_id = ? AND product_id = ?",
    [user_id, product_id],
    (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: "Terjadi kesalahan server." });
      }
      if (results.length === 0) {
        res.status(404).json({ message: "Tidak ada product di keranjang" });
      }
      if (quantity === 0) {
        db.query(
          "DELETE FROM carts WHERE user_id = ? AND product_id = ?",
          [user_id, product_id],
          (err2) => {
            if (err2) {
              console.log(err2);
              return res.status(500).json({ message: "Gagal hapus product" });
            }
            return res
              .status(200)
              .json({ message: "Product berhasil dihapus dari keranjang" });
          }
        );
      } else {
        db.query(
          "UPDATE carts SET quantity = ? WHERE user_id = ? AND product_id = ?",
          [quantity, user_id, product_id],
          (err3) => {
            if (err3) {
              console.log(err3);
              return res.status(500).json({ message: "Gagal update quantity" });
            }
            return res
              .status(200)
              .json({ message: "Quantity berhasil di perbarui" });
          }
        );
      }
    }
  );
};

exports.removeCartItem = (req, res) => {
  const user_id = req.user.userId;
  const product_id = req.params.productId;

  if (!user_id || !product_id === null) {
    return res
      .status(400)
      .json({ message: "User ID, Product ID, dan quantity wajib diisi" });
  }

  db.query(
    "DELETE FROM carts WHERE user_id = ? AND product_id = ?",
    [user_id, product_id],
    (err, results) => {
      if (err) {
        console.log("Gagal hapus product");
        return res
          .status(500)
          .json({ message: "Error saat menghapus produk dari keranjang" });
      }
      if (results.length === 0) {
        return res
          .status(404)
          .json({ message: "Tidak ada product di keranjang" });
      } else {
        res.status(200).json({ message: "Berhasil menghapus product" });
      }
    }
  );
};
