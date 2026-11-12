const express = require("express");
const router = express.Router();

const {
  getAllUsers
} = require("../../controllers/adminphp/userController");

router.get("/", getAllUsers);

module.exports = router;
