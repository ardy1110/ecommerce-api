// routes/orderRoutes.js

const express = require("express");
const router = express.Router();
const orderController = require("../controllers/orderController");
const {
  authenticateToken,
  authorizeRoles,
} = require("../middleware/authMiddleware");

// Route untuk membuat pesanan baru (Checkout)
// Hanya bisa diakses oleh buyer yang terautentikasi
router.post(
  "/",
  authenticateToken,
  authorizeRoles(["buyer"]),
  orderController.createOrder
);

// Route untuk mendapatkan riwayat pesanan
// Bisa diakses oleh buyer (melihat pesanan mereka) atau seller (melihat pesanan produk mereka)
router.get(
  "/",
  authenticateToken,
  authorizeRoles(["buyer", "seller"]),
  orderController.getOrder
);

module.exports = router;
