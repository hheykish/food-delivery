import settingsModel from "../models/settingsModel.js";
import fs from 'fs'
import { getIO } from "../socket.js";

const emitBannerChanged = (image) => getIO()?.emit("banner:changed", { image });

const getBanner = async (req, res) => {
    try {
        const doc = await settingsModel.findOne({ key: "banner" });
        res.json({ success: true, data: { image: doc?.image || "" } });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

const setBanner = async (req, res) => {
    try {
        if (!req.file) return res.json({ success: false, message: "No image uploaded" });
        const prev = await settingsModel.findOne({ key: "banner" });
        if (prev?.image && prev.image !== req.file.filename) {
            fs.unlink(`uploads/${prev.image}`, () => { });
        }
        const doc = await settingsModel.findOneAndUpdate(
            { key: "banner" },
            { image: req.file.filename },
            { new: true, upsert: true }
        );
        emitBannerChanged(doc.image);
        res.json({ success: true, message: "Banner Updated", data: { image: doc.image } });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

export { getBanner, setBanner };
