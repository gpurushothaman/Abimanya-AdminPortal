const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const Cart = require("../../models/admin/Cart");

// exports.addToCart = async (req, res) => {
//   try {
//     const {
//       customerCode,
//       title,
//       description,
//       quantity,
//       price,
//       frontImage,
//       backImage,
//       cartToOrderStatus,
//     } = req.body;

//     // Front image
//     const frontImgMatch = frontImage.match(
//       /^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/
//     );
//     const backImgMatch = backImage.match(
//       /^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/
//     );

//     let frontImagePath = "";
//     let backImagePath = "";
//     if (frontImgMatch && backImgMatch) {
//       const folder = path.join("src/assets/frontend/cart");

//       fs.mkdirSync(folder, { recursive: true });

//       //Front image
//       const frontImgExtension =
//         frontImgMatch[1] === "jpeg" ? "jpg" : frontImgMatch[1];
//       const frontImageBuffer = Buffer.from(frontImgMatch[2], "base64");
//       const frontImageName = crypto.randomUUID() + "." + frontImgExtension;
//       frontImagePath = path
//         .join(folder, frontImageName)
//         .replace(/\\/g, "/")
//         .replace(/^src\//, "");
//       fs.writeFileSync(path.join(folder, frontImageName), frontImageBuffer);

//       //Back image
//       const backImgExtension =
//         backImgMatch[1] === "jpeg" ? "jpg" : backImgMatch[1];
//       const backImageBuffer = Buffer.from(backImgMatch[2], "base64");
//       const backImageName = crypto.randomUUID() + "." + backImgExtension;
//       backImagePath = path
//         .join(folder, backImageName)
//         .replace(/\\/g, "/")
//         .replace(/^src\//, "");
//       fs.writeFileSync(path.join(folder, backImageName), backImageBuffer);
//     }

//     // Save filename in MongoDB
//     const product = await Cart.create({
//       customerCode,
//       title,
//       description,
//       quantity,
//       price,
//       frontImage: frontImagePath,
//       backImage: backImagePath,
//       cartToOrderStatus: cartToOrderStatus,
//     });

//     return res.status(201).json({
//       success: true,
//       message: "Order Placed successfully",
//       data: product,
//     });
//   } catch (error) {
//     return res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };




exports.addToCart = async (req, res) => {
  try {
    const {
      _id,
      customerCode,
      title,
      description,
      quotationData,
      quantity,
      price,
      frontImage,
      backImage,
      cartToOrderStatus,
    } = req.body;

    let frontImagePath = "";
    let backImagePath = "";

    const folder = path.join("src/assets/frontend/cart");

    fs.mkdirSync(folder, { recursive: true });

    // Helper function to save base64 image
    const saveImage = (image) => {
      if (!image || !image.startsWith("data:image/")) {
        return null;
      }

      const match = image.match(
        /^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/
      );

      if (!match) {
        throw new Error("Invalid image format");
      }

      const extension =
        match[1] === "jpeg" ? "jpg" : match[1];

      const imageBuffer = Buffer.from(match[2], "base64");
      const imageName = crypto.randomUUID() + "." + extension;

      fs.writeFileSync(
        path.join(folder, imageName),
        imageBuffer
      );

      return path
        .join(folder, imageName)
        .replace(/\\/g, "/")
        .replace(/^src\//, "");
    };

    // Helper function to delete old image
    const deleteImage = (imagePath) => {
      if (!imagePath) return;

      const fullPath = path.join("src", imagePath);

      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }
    };

    // EDIT OPERATION
    if (_id) {
      const existingProduct = await Cart.findById(_id);

      if (!existingProduct) {
        return res.status(404).json({
          success: false,
          message: "Cart item not found",
        });
      }

      // Update front image only if new image is provided
      if (frontImage && frontImage.startsWith("data:image/")) {
        const newFrontImage = saveImage(frontImage);

        deleteImage(existingProduct.frontImage);

        frontImagePath = newFrontImage;
      } else {
        frontImagePath = existingProduct.frontImage;
      }

      // Update back image only if new image is provided
      if (backImage && backImage.startsWith("data:image/")) {
        const newBackImage = saveImage(backImage);

        deleteImage(existingProduct.backImage);

        backImagePath = newBackImage;
      } else {
        backImagePath = existingProduct.backImage;
      }

      const updatedProduct = await Cart.findByIdAndUpdate(
        _id,
        {
          customerCode,
          title,
          description,
          quotationData,
          quantity,
          price,
          frontImage: frontImagePath,
          backImage: backImagePath,
          cartToOrderStatus,
        },
        { returnDocument: "after",
        runValidators: true, }
      );

      return res.status(200).json({
        success: true,
        message: "Cart updated successfully",
        data: updatedProduct,
      });
    }

    // ADD OPERATION
    frontImagePath = saveImage(frontImage);
    backImagePath = saveImage(backImage);

    const product = await Cart.create({
      customerCode,
      title,
      description,
      quotationData,
      quantity,
      price,
      frontImage: frontImagePath || "",
      backImage: backImagePath || "",
      cartToOrderStatus,
    });

    return res.status(201).json({
      success: true,
      message: "Cart added successfully",
      data: product,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};



exports.copyOrder = async (req, res) => {
  try {
    const { _id } = req.body;

    if (!_id) {
      return res.status(400).json({
        success: false,
        message: "Order ID is required",
      });
    }

    // Find existing cart
    const existingProduct = await Cart.findById(_id);

    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    const folder = path.join("src/assets/frontend/cart");

    fs.mkdirSync(folder, { recursive: true });

    // Duplicate existing image
    const duplicateImage = (imagePath) => {
      if (!imagePath) return "";

      const sourcePath = path.join("src", imagePath);

      if (!fs.existsSync(sourcePath)) {
        return "";
      }

      const extension = path.extname(sourcePath);
      const newImageName = crypto.randomUUID() + extension;

      const destinationPath = path.join(
        folder,
        newImageName
      );

      fs.copyFileSync(sourcePath, destinationPath);

      return path
        .join("assets/frontend/cart", newImageName)
        .replace(/\\/g, "/");
    };

    // Create duplicate images
    const newFrontImage = duplicateImage(
      existingProduct.frontImage
    );

    const newBackImage = duplicateImage(
      existingProduct.backImage
    );

    // Create new cart record
    const newProduct = await Cart.create({
      customerCode: existingProduct.customerCode,
      title: existingProduct.title,
      description: existingProduct.description,
      quotationData: existingProduct.quotationData,
      quantity: existingProduct.quantity,
      price: existingProduct.price,

      frontImage: newFrontImage,
      backImage: newBackImage,

      cartToOrderStatus: existingProduct.cartToOrderStatus,
    });

    return res.status(201).json({
      success: true,
      message: "Order copied successfully",
      data: newProduct,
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
