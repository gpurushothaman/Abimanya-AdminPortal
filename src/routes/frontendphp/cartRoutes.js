const express = require("express");
const router = express.Router();

const {
  addToCart,
  getCartDetails,
  updateCartDetails,
  deleteCartDetails,
  bulkOrder,
  getAllCartDatas,
  getCartDataById
} = require("../../controllers/frontendphp/cartController");

router.post(
  "/",
  addToCart
);

router.post(
  "/bulk-order",
  bulkOrder
);

router.get("/", getCartDetails);
router.get("/:id", getCartDataById);
router.get("/all", getAllCartDatas);
router.put("/:id", updateCartDetails);
router.delete("/:id", deleteCartDetails);

module.exports = router;
