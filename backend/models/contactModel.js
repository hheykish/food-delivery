import mongoose from "mongoose";

// kind: "message" (contact form) or "subscribe" (mailing list, email only)
const contactSchema = new mongoose.Schema({
    kind: { type: String, enum: ["message", "subscribe"], default: "message" },
    name: { type: String, default: "" },
    email: { type: String, required: true, trim: true, lowercase: true },
    message: { type: String, default: "" },
    date: { type: Date, default: Date.now },
});

const contactModel = mongoose.models.contact || mongoose.model("contact", contactSchema);
export default contactModel;
