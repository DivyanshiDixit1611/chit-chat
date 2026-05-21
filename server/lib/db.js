import mongoose from "mongoose";

export const connectDB = async () => {
    try {
        await mongoose.connect(`${process.env.MONGODB_URI}/chat-app`);

        console.log("Database Connected");

        mongoose.connection.on("connected", () => {
            console.log("Mongoose connected to DB");
        });

        mongoose.connection.on("error", (err) => {
            console.log("Mongoose connection error:", err);
        });

    } catch (e) {
        console.log("Problem occurred while connecting to database:", e);
    }
};