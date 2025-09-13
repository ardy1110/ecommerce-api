// routes/cartRoutes.js

const express = require("express");
const router = express.Router();
const cartController = require("../controllers/cartController");
const {
  authenticateToken,
  authorizeRoles,
} = require("../middleware/authMiddleware");

router.post(
  "/",
  authenticateToken,
  authorizeRoles(["buyer"]),
  cartController.addItemToCart
);

router.get(
  "/",
  authenticateToken,
  authorizeRoles(["buyer"]),
  cartController.getCartItems
);

router.put(
  "/:productId",
  authenticateToken,
  authorizeRoles(["buyer"]),
  cartController.updateCartItem
);

router.delete(
  "/:productId",
  authenticateToken,
  authorizeRoles(["buyer"]),
  cartController.removeCartItem
);

module.exports = router;
