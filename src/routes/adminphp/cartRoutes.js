const express = require("express");
const router = express.Router();

const {
  getAllCartDatas,
  updateCartDetails,
  deleteCartDetails
} = require("../../controllers/adminphp/cartController");

router.get("/", getAllCartDatas);
router.put("/:id", updateCartDetails);
router.delete("/:id", deleteCartDetails);

module.exports = router;
