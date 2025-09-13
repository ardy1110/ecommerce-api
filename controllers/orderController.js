const db = require("../db");

exports.createOrder = (req, res) => {
  const user_id = req.user.userId;

  db.beginTransaction((err) => {
    if (err) {
      console.error(err.message);
      return res.status(500).json({ message: "Gagal memulai transaksi." });
    }

    db.query(
      `SELECT c.product_id, c.quantity, p.price, p.stock, p.name 
       FROM carts c JOIN products p ON c.product_id = p.id 
       WHERE c.user_id = ?`,
      [user_id],
      (err, results) => {
        if (err) {
          console.error(err.message);
          db.rollback(() => {});
          return res.status(500).json({ message: "Gagal mengambil data keranjang." });
        }

        if (results.length === 0) {
          db.rollback(() => {});
          return res.status(400).json({ message: "Keranjang belanja Anda kosong." });
        }

        let totalAmount = 0;
        const orderItemData = [];

        for (const item of results) {
          if (item.quantity > item.stock) {
            db.rollback(() => {});
            return res.status(400).json({
              message: `Stock produk ${item.name} tidak mencukupi. Tersedia ${item.stock}, diminta ${item.quantity}`,
            });
          }
          totalAmount += item.quantity * item.price;
          orderItemData.push([item.product_id, item.quantity, item.price]);
        }

        db.query(
          "INSERT INTO orders (user_id, total_amount, status) VALUES (?, ?, ?)",
          [user_id, totalAmount, "pending"],
          (err2, orderResult) => {
            if (err2) {
              console.error(err2.message);
              db.rollback(() => {});
              return res.status(500).json({ message: "Gagal membuat pesanan." });
            }

            const order_id = orderResult.insertId;

            let completed = 0;
            let hasError = false;

            for (const item of orderItemData) {
              db.query(
                "INSERT INTO order_items (order_id, product_id, quantity, price_at_purchase) VALUES (?, ?, ?, ?)",
                [order_id, item[0], item[1], item[2]],
                (err3) => {
                  if (err3 && !hasError) {
                    hasError = true;
                    console.error(err3.message);
                    db.rollback(() => {
                      return res.status(500).json({ message: "Gagal menyimpan detail pesanan." });
                    });
                  }

                  completed++;
                  if (completed === orderItemData.length && !hasError) {
                    // Update stock setelah semua order_items selesai
                    updateStockAndCommit(order_id, results, user_id, res);
                  }
                }
              );
            }
          }
        );
      }
    );
  });
};

function updateStockAndCommit(order_id, cartItems, user_id, res) {
  let completedStock = 0;
  let hasError = false;

  for (const item of cartItems) {
    db.query(
      "UPDATE products SET stock = stock - ? WHERE id = ?",
      [item.quantity, item.product_id],
      (err4) => {
        if (err4 && !hasError) {
          hasError = true;
          console.error(err4.message);
          db.rollback(() => {
            return res.status(500).json({ message: "Gagal update stock." });
          });
        }

        completedStock++;
        if (completedStock === cartItems.length && !hasError) {
          // Kosongkan cart
          db.query("DELETE FROM carts WHERE user_id = ?", [user_id], (err5) => {
            if (err5) {
              console.error(err5.message);
              db.rollback(() => {
                return res.status(500).json({ message: "Gagal menghapus cart." });
              });
            }

            db.commit((errCommit) => {
              if (errCommit) {
                console.error(errCommit.message);
                db.rollback(() => {});
                return res.status(500).json({ message: "Gagal menyimpan pesanan." });
              }

              res.status(200).json({
                message: `Pesanan Berhasil dibuat!`,
                order_id: order_id,
              });
            });
          });
        }
      }
    );
  }
}


exports.getOrder = (req, res) => {
  const user_id = req.user.userId;
  const user_role = req.user.role;

  let ordersQuery;
  let queryParams;

  if (user_role === "buyer") {
    // Pembeli melihat pesanan mereka sendiri
    ordersQuery = `
                SELECT
                    o.id AS order_id,
                    o.order_date,
                    o.total_amount,
                    o.status,
                    oi.product_id,
                    oi.quantity,
                    oi.price_at_purchase,
                    p.name AS product_name,
                    p.image_url
                FROM orders o
                JOIN order_items oi ON o.id = oi.order_id
                JOIN products p ON oi.product_id = p.id
                WHERE o.user_id = ?
                ORDER BY o.order_date DESC;
            `;
    queryParams = [user_id];
  } else if (user_role === "seller") {
    // Penjual melihat pesanan yang berisi produk mereka
    ordersQuery = `
                SELECT
                    o.id AS order_id,
                    o.order_date,
                    o.total_amount,
                    o.status,
                    oi.product_id,
                    oi.quantity,
                    oi.price_at_purchase,
                    p.name AS product_name,
                    p.image_url,
                    u.email AS buyer_email
                FROM orders o
                JOIN order_items oi ON o.id = oi.order_id
                JOIN products p ON oi.product_id = p.id
                JOIN users u ON o.user_id = u.id
                WHERE p.seller_id = ?
                ORDER BY o.order_date DESC;
            `;
    queryParams = [user_id];
  } else {
    return res.status(403).json({
      message: "Akses ditolak: Peran tidak valid untuk melihat pesanan.",
    });
  }
  db.query(ordersQuery, queryParams, (err, orders) => {
    if (err) {
      console.error("Gagal mengambil data pesanan:", err.message);
      return res
        .status(500)
        .json({ message: "Terjadi kesalahan server saat mengambil pesanan." });
    }

    const groupedOrders = orders.reduce((acc, item) => {
      if (!acc[item.order_id]) {
        acc[item.order_id] = {
          order_id: item.order_id,
          order_date: item.order_date,
          total_amount: item.total_amount,
          status: item.status,
          buyer_email: item.buyer_email || undefined,
          items: [],
        };
      }
      acc[item.order_id].items.push({
        product_id: item.product_id,
        product_name: item.product_name,
        quantity: item.quantity,
        price_at_purchase: item.price_at_purchase,
        image_url: item.image_url,
      });
      return acc;
    }, {});

    res.status(200).json(Object.values(groupedOrders));
  });
};
