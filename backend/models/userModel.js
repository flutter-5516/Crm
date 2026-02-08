import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    shop: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shop",
      required: true,
    },

    name: {
      type: String,
      required: true,
    },

    phone: {
      type: String,
      required: true,
    },

    email: String,

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["owner", "manager", "sales", "accountant"],
      required: true,
    },

    permissions: [String],

    isActive: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: Date,
  },

  {
    timestamps: true,
  },
);

export const User = mongoose.model("User", userSchema);
