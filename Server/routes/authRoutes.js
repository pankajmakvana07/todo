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

// Test email endpoint (for debugging)
router.post("/test-email", async (req, res) => {
  try {
    const nodemailer = require("nodemailer");
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Verify connection
    await transporter.verify();
    console.log("✅ SMTP connection successful");

    // Send test email
    const info = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: req.body.email || process.env.EMAIL_USER,
      subject: "Test Email - Todo App",
      html: "<h1>Test Email</h1><p>If you receive this, your email configuration is working!</p>",
    });

    res.status(200).json({ 
      success: true,
      message: "Test email sent successfully",
      info: info.response 
    });
  } catch (error) {
    console.error("❌ Test email error:", error);
    res.status(500).json({ 
      success: false,
      message: "Test email failed",
      error: error.message 
    });
  }
});

module.exports = router;
