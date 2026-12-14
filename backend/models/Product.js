const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"], trim: true },
    category: {
      type: String,
      required: true,
      enum: ["Plants", "Pots", "Manure & Soil", "Accessories"],
    },
    price: { type: Number, required: [true, "Price is required"], min: 0 },
    mrp: { type: Number, min: 0 },
    description: { type: String, default: "" },
    care: { type: String, default: "" },
    stock: { type: Number, default: 0, min: 0 },
    tag: { type: String, default: "" },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    image: { type: String, default: "" }, // optional: real photo URL, e.g. "/images/monstera.jpg"
    art: { type: String, default: "" }, // which illustration to draw when there is no photo
    label: { type: String, default: "" }, // short text printed on manure bags / bottles
    color: { type: String, default: "#DCE5D2" }, // backdrop colour for the illustration
    accent: { type: String, default: "#C4704A" }, // pot / bag colour for the illustration
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
