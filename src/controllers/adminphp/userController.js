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

exports.updateUserDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const userData = await User.findByIdAndUpdate(id, req.body, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!userData) {
      return res.status(404).json({
        success: false,
        message: "User status changed successfully",
      });
    }

    return res.status(200).json({
      success: true,
      data: userData,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};