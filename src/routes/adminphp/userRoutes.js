const express = require("express");
const router = express.Router();

const {
  getAllUsers,
  updateUserDetails
} = require("../../controllers/adminphp/userController");

router.get("/", getAllUsers);
router.put("/:customerCode", updateUserDetails);

module.exports = router;
