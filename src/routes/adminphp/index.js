const express = require("express");

const router = express.Router();

router.use("/user", require("./userRoutes"));
router.use("/cart", require("./cartRoutes"));
module.exports = router;