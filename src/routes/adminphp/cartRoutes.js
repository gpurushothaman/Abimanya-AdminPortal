const express = require("express");
const router = express.Router();

const {
  getAllCartDatas,
  updateCartDetails
} = require("../../controllers/adminphp/cartController");

router.get("/", getAllCartDatas);
router.put("/:id", updateCartDetails);

module.exports = router;
