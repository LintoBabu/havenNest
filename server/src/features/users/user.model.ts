import { model, Schema, type HydratedDocument, type InferSchemaType } from "mongoose";

/** A friendly illustrated avatar, unique per username (DiceBear "Notionists", free to use). */
export const avatarFor = (username: string) =>
  `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(username)}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;

const userSchema = new Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true, select: false },
    avatar: { type: String },
    /** Listings this user saved (♥). Kept small and private; never shown to others. */
    saved: { type: [{ type: Schema.Types.ObjectId, ref: "Listing" }], default: [], select: false },
  },
  { timestamps: true },
);

userSchema.pre("save", function setDefaultAvatar() {
  if (!this.avatar) this.avatar = avatarFor(this.username);
});

export type User = InferSchemaType<typeof userSchema>;
export type UserDocument = HydratedDocument<User>;

export const UserModel = model("User", userSchema);

/** The user as returned by the API: never includes the password hash. */
export const toPublicUser = (user: UserDocument) => {
  const { password: _password, __v: _v, ...rest } = user.toObject();
  return rest;
};
