import galleryModel from "../models/galleryModel.js";
import fs from 'fs'
import { getIO } from "../socket.js";

// storefront gallery refreshes the moment admin adds/removes a photo
const emitGalleryChanged = (action, photo) => getIO()?.emit("gallery:changed", { action, photo });

const listGallery = async (req, res) => {
    try {
        const photos = await galleryModel.find({}).sort({ date: -1 });
        res.json({ success: true, data: photos });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

const addGallery = async (req, res) => {
    try {
        if (!req.file) return res.json({ success: false, message: "No image uploaded" });
        const photo = new galleryModel({ image: req.file.filename });
        await photo.save();
        emitGalleryChanged("added", photo);
        res.json({ success: true, message: "Photo Added" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

const removeGallery = async (req, res) => {
    try {
        const photo = await galleryModel.findById(req.body.id);
        if (photo) {
            fs.unlink(`uploads/${photo.image}`, () => { });
            await galleryModel.findByIdAndDelete(req.body.id);
            emitGalleryChanged("removed", { _id: req.body.id });
        }
        res.json({ success: true, message: "Photo Removed" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

export { listGallery, addGallery, removeGallery };
