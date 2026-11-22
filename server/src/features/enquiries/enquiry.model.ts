import { model, Schema, type InferSchemaType } from "mongoose";

/** A message from a would-be tenant or buyer to a listing's owner. */
const enquirySchema = new Schema(
  {
    listing: { type: Schema.Types.ObjectId, ref: "Listing", required: true },
    from: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    to: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    message: { type: String, required: true, trim: true },
    /** Optional contact number the sender chose to share. */
    phone: { type: String, trim: true },
    readAt: { type: Date },
    /** Participants who removed the enquiry from their own inbox or outbox. */
    deletedBy: { type: [Schema.Types.ObjectId], default: [], select: false },
  },
  { timestamps: true },
);

enquirySchema.index({ to: 1, createdAt: -1 });

export type Enquiry = InferSchemaType<typeof enquirySchema>;
export const EnquiryModel = model("Enquiry", enquirySchema);
