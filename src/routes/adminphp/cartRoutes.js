const express = require("express");
const router = express.Router();

const {
  getAllCartDatas
} = require("../../controllers/adminphp/cartController");

router.get("/", getAllCartDatas);

module.exports = router;
