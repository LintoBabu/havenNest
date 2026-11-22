import mongoose from "mongoose";

const listingSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [10, "Name must be at least 10 characters"],
      maxlength: [62, "Name must be at most 62 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
    },
    address: {
      type: String,
      required: [true, "Address is required"],
      trim: true,
    },
    regularPrice: {
      type: Number,
      required: [true, "Regular price is required"],
      min: [1, "Regular price must be positive"],
    },
    discountPrice: {
      type: Number,
      default: 0,
      min: [0, "Discount price cannot be negative"],
    },
    bathrooms: {
      type: Number,
      required: true,
      min: [1, "At least 1 bathroom"],
      max: [10, "At most 10 bathrooms"],
    },
    bedrooms: {
      type: Number,
      required: true,
      min: [1, "At least 1 bedroom"],
      max: [10, "At most 10 bedrooms"],
    },
    furnished: { type: Boolean, default: false },
    parking: { type: Boolean, default: false },
    type: {
      type: String,
      required: true,
      enum: { values: ["rent", "sale"], message: "Type must be rent or sale" },
    },
    offer: { type: Boolean, default: false },
    imageUrls: {
      type: [String],
      validate: [
        {
          validator: (urls) => urls.length >= 1,
          message: "At least one image is required",
        },
        {
          validator: (urls) => urls.length <= 6,
          message: "At most 6 images are allowed",
        },
      ],
    },
    userRef: {
      type: String,
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

listingSchema.pre("validate", function checkDiscount(next) {
  if (this.offer && this.discountPrice >= this.regularPrice) {
    this.invalidate("discountPrice", "Discount price must be lower than regular price");
  }
  next();
});

const Listing = mongoose.model("Listing", listingSchema);

export default Listing;
