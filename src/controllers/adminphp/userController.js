const User = require("../../models/admin/User");

exports.getAllUsers = async (req, res) => {
  try {
    const Users = await User.find();

    res.status(200).json({
      success: true,
      count: Users.length,
      data: Users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};