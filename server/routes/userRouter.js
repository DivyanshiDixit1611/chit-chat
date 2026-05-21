import express from "express"
import {protectRoute} from '../middleware/auth.middleware.js'
import { checkAuth, login, signup, updateProfile } from "../controllers/user.controller.js";
import { upload } from "../middleware/multer.middleware.js";
const userRouter=express.Router();
userRouter.post("/signup",signup);
userRouter.post("/login",login);
userRouter.post("/update-profile",protectRoute,upload.single("profilePic"),updateProfile);
userRouter.get("/check",protectRoute,checkAuth);
export default userRouter;