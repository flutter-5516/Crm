import jwt from "jsonwebtoken";
import { User } from "../models/userModel.js";

//user logged in ke liye agar loged in h token id generate hui h
export const isAuth = async (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Not authenticated, please login",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SEC);

    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      return res.status(400).json({
        message: "Token expired",
      });
    }

    req.user = user;
    req.shop = decoded.shopId;

    next();
  } catch (err) {
    res.status(500).json({
      message: "Please Login again",
    });
  }
};
