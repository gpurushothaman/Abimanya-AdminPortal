const express = require("express");
const router = express.Router();

const {
  addToCart,
  getCartDetails
} = require("../../controllers/frontendphp/cartController");

router.post(
  "/",
  addToCart
);

router.get("/", getCartDetails);

module.exports = router;
