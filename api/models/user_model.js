import mongoose from "mongoose";

const DEFAULT_AVATAR =
  "https://api.dicebear.com/9.x/initials/svg?backgroundType=gradientLinear&seed=";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, "Username is required"],
      unique: true,
      trim: true,
      minlength: [3, "Username must be at least 3 characters"],
      maxlength: [30, "Username must be at most 30 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email"],
    },
    password: {
      type: String,
      required: true,
    },
    avatar: {
      type: String,
    },
  },
  { timestamps: true }
);

userSchema.pre("save", function setDefaultAvatar(next) {
  if (!this.avatar) this.avatar = DEFAULT_AVATAR + encodeURIComponent(this.username);
  next();
});

const User = mongoose.model("User", userSchema);

export default User;
