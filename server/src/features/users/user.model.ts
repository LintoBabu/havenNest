import { model, Schema, type HydratedDocument, type InferSchemaType } from "mongoose";

export const USERNAME_COLLATION = { locale: "en", strength: 2 } as const;

/** A friendly illustrated avatar, unique per username (DiceBear "Notionists", free to use). */
export const avatarFor = (username: string) =>
  `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(username)}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;

const userSchema = new Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    displayName: { type: String, trim: true, maxlength: 60 },
    password: { type: String, required: true, select: false },
    sessionVersion: { type: Number, default: 0, select: false },
    passwordResetHash: { type: String, index: { sparse: true }, select: false },
    passwordResetExpiresAt: { type: Date, select: false },
    passwordResetRequestedAt: { type: Date, select: false },
    avatar: { type: String },
    /** Listings this user saved (♥). Kept small and private; never shown to others. */
    saved: { type: [{ type: Schema.Types.ObjectId, ref: "Listing" }], default: [], select: false },
  },
  { timestamps: true },
);

userSchema.index(
  { username: 1 },
  { name: "username_case_insensitive", unique: true, collation: USERNAME_COLLATION },
);

userSchema.pre("save", function setDefaultAvatar() {
  if (!this.avatar) this.avatar = avatarFor(this.username);
});

export type User = InferSchemaType<typeof userSchema>;
export type UserDocument = HydratedDocument<User>;

export const UserModel = model("User", userSchema);

/** The user as returned by the API: never includes the password hash. */
export const toPublicUser = (user: UserDocument) => {
  const {
    password: _password,
    sessionVersion: _sessionVersion,
    passwordResetHash: _passwordResetHash,
    passwordResetExpiresAt: _passwordResetExpiresAt,
    passwordResetRequestedAt: _passwordResetRequestedAt,
    __v: _v,
    ...rest
  } = user.toObject();
  return rest;
};
