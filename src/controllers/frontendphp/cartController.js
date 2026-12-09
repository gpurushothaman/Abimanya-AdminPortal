const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const Cart = require("../../models/admin/Cart");

exports.addToCart = async (req, res) => {
  try {
    const {
      customerCode,
      title,
      description,
      quantity,
      price,
      frontImage,
      backImage,
      cartToOrderStatus,
    } = req.body;

    // Front image
    const frontImgMatch = frontImage.match(
      /^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/
    );
    const backImgMatch = backImage.match(
      /^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/
    );

    let frontImagePath = "";
    let backImagePath = "";
    if (frontImgMatch && backImgMatch) {
      const folder = path.join("src/assets/frontend/cart");

      fs.mkdirSync(folder, { recursive: true });

      //Front image
      const frontImgExtension =
        frontImgMatch[1] === "jpeg" ? "jpg" : frontImgMatch[1];
      const frontImageBuffer = Buffer.from(frontImgMatch[2], "base64");
      const frontImageName = crypto.randomUUID() + "." + frontImgExtension;
      frontImagePath = path
        .join(folder, frontImageName)
        .replace(/\\/g, "/")
        .replace(/^src\//, "");
      fs.writeFileSync(path.join(folder, frontImageName), frontImageBuffer);

      //Back image
      const backImgExtension =
        backImgMatch[1] === "jpeg" ? "jpg" : backImgMatch[1];
      const backImageBuffer = Buffer.from(backImgMatch[2], "base64");
      const backImageName = crypto.randomUUID() + "." + backImgExtension;
      backImagePath = path
        .join(folder, backImageName)
        .replace(/\\/g, "/")
        .replace(/^src\//, "");
      fs.writeFileSync(path.join(folder, backImageName), backImageBuffer);
    }

    // Save filename in MongoDB
    const product = await Cart.create({
      customerCode,
      title,
      description,
      quantity,
      price,
      frontImage: frontImagePath,
      backImage: backImagePath,
      cartToOrderStatus: cartToOrderStatus,
    });

    return res.status(201).json({
      success: true,
      message: "Order Placed successfully",
      data: product,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getCartDetails = async (req, res) => {
  try {
    const customerCode = req.query.customerCode;
    const cartDatas = await Cart.find({
      customerCode: customerCode,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: cartDatas.length,
      data: cartDatas,
    });
  } catch (error) {
    console.log("ERROR =>", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.updateCartDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const updatedCart = await Cart.findByIdAndUpdate(id, req.body, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!updatedCart) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: updatedCart,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.deleteCartDetails = async (req, res) => {
  try {
    const cart = await Cart.findById(req.params.id);

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    // Delete image from uploads folder
    if (cart) {
      const uploadFolder = path.join(
        process.cwd(),
        "src",
        "assets",
        "frontend",
        "cart"
      );

      const images = [cart.frontImage, cart.backImage];

      for (const image of images) {
        if (image) {
          const fileName = path.basename(image);
          const imagePath = path.join(uploadFolder, fileName);

          if (fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
          }
        }
      }
    }
    const deletedCart = await Cart.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Cart item deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.bulkOrder = async (req, res) => {
  try {
      const { cartItemIds } = req.body;

      await Cart.updateMany(
          {
              _id: { $in: cartItemIds }
          },
          {
              $set: {
                  cartToOrderStatus: true,
                  orderStatus: "Pending",
                  orderDate: new Date()
              }
          }
      );

      return res.status(200).json({
          success: true,
          message: "Bulk order placed successfully"
      });

  } catch (error) {
      return res.status(500).json({
          success: false,
          message: error.message
      });
  }
};


exports.getAllCartDatas = async (req, res) => {
  try {    
    const cartDatas = await Cart.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: cartDatas.length,
      data: cartDatas,
    });
  } catch (error) {
    console.log("ERROR =>", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getCartDataById = async (req, res) => {
  try {
      const { id } = req.params;
      console.log(id)

      const cartData = await Cart.findById(id);

      if (!cartData) {
          return res.status(404).json({
              success: false,
              message: "Cart data not found"
          });
      }

      res.status(200).json({
          success: true,
          data: cartData
      });

  } catch (error) {
      console.log("ERROR =>", error);

      res.status(500).json({
          success: false,
          message: error.message
      });
  }
};
