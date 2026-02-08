import mongoose from "mongoose";

const CounterSchema = new mongoose.Schema({
  shop: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Shop",
    required: true,
  },
  key: {
    type: String, 
    required: true,
  },
  seq: {
    type: Number,
    default: 0,
  },
});

CounterSchema.index({ shop: 1, key: 1 }, { unique: true });

export default mongoose.model("Counter", CounterSchema);
