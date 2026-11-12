const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const Cart = require("../../models/admin/Cart");

exports.addToCart = async (req, res) => {
  try {
    const { customerCode, title,  description, quantity, price, frontImage, backImage } = req.body;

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
      const frontImgExtension = frontImgMatch[1] === "jpeg" ? "jpg" : frontImgMatch[1];
      const frontImageBuffer = Buffer.from(frontImgMatch[2], "base64");    
      const frontImageName = crypto.randomUUID() + "." + frontImgExtension;
      frontImagePath = path.join(folder, frontImageName).replace(/\\/g, "/")
      .replace(/^src\//, "");        
      fs.writeFileSync(path.join(folder, frontImageName), frontImageBuffer);

      //Back image
      const backImgExtension = backImgMatch[1] === "jpeg" ? "jpg" : backImgMatch[1];
      const backImageBuffer = Buffer.from(backImgMatch[2], "base64");    
      const backImageName = crypto.randomUUID() + "." + backImgExtension;
      backImagePath = path.join(folder, backImageName).replace(/\\/g, "/")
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
        backImage : backImagePath
    });

    return res.status(201).json({
        success: true,
        message: "Order Placed successfully",
        data: product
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
      customerCode: customerCode
    });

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