import mongoose from "mongoose";

export const  connectDB = async () =>{
    if (!process.env.MONGODB_URI) {
        console.error("MONGODB_URI is not set in backend/.env — database-backed endpoints will fail")
        return
    }
    try {
        await mongoose.connect(process.env.MONGODB_URI)
        console.log("DB Connected")
    } catch (error) {
        console.error("DB connection failed:", error.codeName || error.message)
    }
}


// add your mongoDB connection string above.
// Do not use '@' symbol in your databse user's password else it will show an error.