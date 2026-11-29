const Cart = require("../../models/admin/Cart");

exports.getAllCartDatas = async (req, res) => {
  try {
    const cart = await Cart.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: cart.length,
      data: cart,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};