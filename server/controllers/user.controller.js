import { generateToken } from "../lib/utils.js";
import { User }from "../models/user.model.js";
import bcrypt from "bcryptjs";
import cloudinary from "../lib/cloudinary.js"
import fs from "fs";
// ================= SIGNUP =================
export const signup = async (req, res) => {
    try {
        const { fullName, email, bio, password } = req.body;

        // Validation
        if (!fullName || !email || !password || !bio) {
            return res.status(400).json({
                success: false,
                message: "Missing Details"
            });
        }

        // Check existing user
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "User already exists"
            });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        const newUser = await User.create({
            fullName,
            email,
            password: hashedPassword,
            bio
        });

        // Generate token
        const token = generateToken(newUser._id);

        // Remove password from response
        const userData = {
            ...newUser._doc,
            password: undefined
        };

        return res.status(201).json({
            success: true,
            userData,
            token,
            message: "Account created successfully"
        });

    } catch (error) {
        console.log(error.message);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ================= LOGIN =================
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validation
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // Find user
        const userData = await User.findOne({ email });
        if (!userData) {
            return res.status(400).json({
                success: false,
                message: "Invalid email"
            });
        }

        // Compare password
        const isPasswordCorrect = await bcrypt.compare(password, userData.password);
        if (!isPasswordCorrect) {
            return res.status(400).json({
                success: false,
                message: "Invalid password"
            });
        }

        // Generate token
        const token = generateToken(userData._id);

        // Remove password
        const userWithoutPassword = {
            ...userData._doc,
            password: undefined
        };

        return res.status(200).json({
            success: true,
            userData: userWithoutPassword,
            token,
            message: "Login successful"
        });

    } catch (error) {
        console.log(error.message);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ================= CHECK AUTH =================
export const checkAuth = (req, res) => {
    return res.status(200).json({
        success: true,
        user: req.user
    });
};

// ================= UPDATE PROFILE =================
export const updateProfile = async (req, res) => {
    let profilePicUrl;
    let profilePicId;

    try {
        const { bio, fullName } = req.body;
        const userId = req.user._id;

        // Get existing user
        const user = await User.findById(userId);

        if (req.file) {
            try {
                // ✅ Upload new image
                const uploadResult = await cloudinary.uploader.upload(req.file.path);

                profilePicUrl = uploadResult.secure_url;
                profilePicId = uploadResult.public_id;

                // ✅ Delete old image from Cloudinary
                if (user.profilePicId) {
                    await cloudinary.uploader.destroy(user.profilePicId);
                }

            } catch (err) {
                console.log("Cloudinary Error:", err.message);
                return res.status(500).json({
                    success: false,
                    message: "Image upload failed"
                });
            } finally {
                // ✅ Always delete local file
                fs.unlink(req.file.path, (err) => {
                    if (err) console.log("File delete error:", err.message);
                });
            }
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            {
                ...(profilePicUrl && {
                    profilePic: profilePicUrl,
                    profilePicId: profilePicId
                }),
                bio,
                fullName
            },
            { new: true }
        );

        return res.status(200).json({
            success: true,
            user: updatedUser
        });

    } catch (error) {
        console.log(error.message);
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};