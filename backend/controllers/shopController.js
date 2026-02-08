import { Shop } from "../models/shopModel.js";
import TryCatch from "../utils/TryCatch.js";
import generateToken from "../utils/generateToken.js";
import bcrypt from "bcrypt";
import { User } from "../models/userModel.js";
import mongoose from "mongoose";

export const registerShop = TryCatch(async (req, res) => {
  //Either both Shop + Owner are created
  //Or neither is created
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const {
      name,
      ownerName,
      phone,
      email,
      password,
      address,
      businessCategory,
      gstNumber,
    } = req.body;

    const existingShop = await Shop.findOne({ phone }).session(session);
    if (existingShop) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({
        message: "Shop already registered with this phone number",
      });
    }

    // array is used because to maintain atomicity so that both the shop and user session are created simutaneouly
    const [shop] = await Shop.create(
      [
        {
          shopname: name,
          ownerName,
          phone,
          email,
          address,
          businessCategory,
          gstNumber,
        },
      ],
      { session },
    );

    const hashedPassword = await bcrypt.hash(password, 10);

    const [owner] = await User.create(
      [
        {
          shop: shop._id,
          name: ownerName,
          phone,
          email,
          password: hashedPassword,
          role: "owner",
          permissions: ["*"],
        },
      ],
      { session },
    );

    await session.commitTransaction();
    session.endSession();

    generateToken({ userId: owner._id, shopId: shop._id }, res);

    res.status(201).json({
      message: "Shop registered successfully",
      data: {
        shop,
        user: owner,
      },
    });
  } catch (error) {
    await session.abortTransaction();
    session.endSession();

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});
