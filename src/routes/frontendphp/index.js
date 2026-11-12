const express = require("express");

const router = express.Router();

router.use("/cart", require("./cartRoutes"));

module.exports = router;