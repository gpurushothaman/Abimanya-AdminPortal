const User = require("../../models/admin/User");

exports.getAllUsers = async (req, res) => {
  try {
    const Users = await User.find({ role: "user" }) .select({
      name: 1,
      email: 1,
      role: 1,
      customerCode: 1,
      country_name: 1,
      state: 1,
      city: 1,
      address: 1,
      phone: 1,
      status: 1,
      _id: 0,
      password: 0,
    })
    .lean();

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
    const { customerCode } = req.params;  

    const userData = await User.findOneAndUpdate(
      { customerCode: String(customerCode).trim() },
      {
        $set: {
          status: req.body.status         
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
        projection: { password: 0 },
      }
    );

    if (!userData) {
      return res.status(404).json({
        success: false,
        message: "User not found",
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