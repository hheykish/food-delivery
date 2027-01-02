import mongoose from "mongoose";

// key/value store for site settings (currently: storefront banner image)
const settingsSchema = new mongoose.Schema({
    key: { type: String, required: true, unique: true },
    image: { type: String, default: "" },
});

const settingsModel = mongoose.models.settings || mongoose.model("settings", settingsSchema);
export default settingsModel;
