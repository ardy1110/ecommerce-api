const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");
const {
  authenticateToken,
  authorizeRoles,
} = require("../middleware/authMiddleware");

router.get("/", productController.getAllProducts);

router.post(
  "/",
  authenticateToken,
  authorizeRoles(["seller"]),
  productController.addProduct
);

router.get("/:productId", productController.getAllProductsById);

router.put(
  "/:productId",
  authenticateToken,
  authorizeRoles(["seller"]),
  productController.updateProduct
);

router.delete(
  "/:productId",
  authenticateToken,
  authorizeRoles(["seller"]),
  productController.deleteProduct
);

module.exports = router;
