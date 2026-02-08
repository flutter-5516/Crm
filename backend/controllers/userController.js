import TryCatch from "../utils/TryCatch.js";
import { User } from "../models/userModel.js";
import generateToken from "../utils/generateToken.js";
import bcrypt from "bcrypt";

export const loginUser = TryCatch(async (req, res) => {
  const { phone, email, password } = req.body;

  const user = await User.findOne({
    $or: [{ phone }, { email }],
    isActive: true
  }).populate("shop");

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Invalid credentials"
    });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: "Invalid credentials"
    });
  }

  generateToken(
    { userId: user._id, shopId: user.shop._id },
    res
  );

  // Remove password before sending response 
  const { password: _, ...userWithoutPassword } = user.toObject();

  user.lastLoginAt = new Date();
  await user.save();

  res.json({
    success: true,
    message: "User logged in successfully",
    user
  });
});


// for other person access other than owner
export const CreateUser = TryCatch(async (req, res) => {
  const shopId = req.user.shop;

  const { name, phone, email, role, password } = req.body;

  const existingUser = await User.findOne({ shop: shopId, phone });

  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: "User already exists with this phone",
    });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await User.create({
    shop: shopId,
    name,
    phone,
    email,
    role,
    password: hashedPassword,
  });

  res.status(201).json({
    success: true,
    message: "User created successfully",
    data: user,
  });
});

export const GetAllUser = TryCatch(async (req, res) => {
  const users = await User.find({ shop: req.user.shop })
    .select("-password")
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    data: users,
  });
});

export const LogOutUser = TryCatch(async (req, res) => {
 res.cookie("token", "", { maxAge: 0 });

  res.json({
    message: "Logged out successfully",
  });
});

export const userProfile = TryCatch(async (req, res) => {
   const user = await User.findOne({
    _id: req.params.id,
    shop: req.user.shop
  }).select("-password");

  if (!user) {
    return res.status(404).json({
      message: "No user with this id",
    });
  }

  res.json(user);
});
