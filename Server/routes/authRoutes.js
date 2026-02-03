const express = require("express");
const { register, login, getProfile, getAllUsers, forgotPassword, resetPassword } = require("../controllers/authController");
const authMiddleware = require("../middleware/auth");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/profile", authMiddleware, getProfile);
router.get("/users", authMiddleware, getAllUsers);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);



module.exports = router;
