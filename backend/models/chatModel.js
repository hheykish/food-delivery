import mongoose from "mongoose";

// sender: "user" | "bot" | "admin" — userId is "guest" when not signed in
const chatSchema = new mongoose.Schema({
    userId: { type: String, required: true, index: true },
    sender: { type: String, enum: ["user", "bot", "admin"], required: true },
    text: { type: String, required: true },
}, { timestamps: true });

const chatModel = mongoose.models.chat || mongoose.model("chat", chatSchema);
export default chatModel;
