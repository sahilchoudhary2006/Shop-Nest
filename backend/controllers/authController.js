const User = require("../model/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { OAuth2Client } = require("google-auth-library");
const sendEmail = require("../utils/sendEmail");


const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });
};

const buildAuthResponse = (user) => ({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    token: generateToken(user._id),
});

const getGoogleClientId = () => {
    const id = process.env.GOOGLE_CLIENT_ID?.trim();
    if (!id || id.startsWith("your_")) return null;
    return id;
};

// Register a new user
const registerUser = async (req, res) => {
    const { name, email, password } = req.body || {};

    try {
        if (!name || !email || !password) {
            return res.status(400).json({ message: "Name, email, and password are required" });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const existingUser = await User.findOne({ email: normalizedEmail });

        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
        });

        if (user) {
            const otp = Math.floor(100000 + Math.random() * 900000).toString();

            const message = `
            Welcome to ShopNest, ${user.name}! Thank you for registering.
            Your OTP for ShopNest registration is: ${otp}`;

            // Dispatch email in the background so slow/invalid SMTP never blocks registration
            sendEmail(user.email, "Welcome to ShopNest - Your OTP for Registration", message).catch(
                () => {}
            );

            return res.status(201).json(buildAuthResponse(user));
        }

        return res.status(400).json({ message: "Failed to register user" });
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

// Login user
const loginUser = async (req, res) => {
    const { email, password } = req.body || {};

    try {
        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const user = await User.findOne({ email: normalizedEmail });

        if (!user) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        if (!user.password) {
            return res.status(400).json({
                message: "This account uses Google Sign-In. Please continue with Google.",
            });
        }

        if (await bcrypt.compare(password, user.password)) {
            return res.json(buildAuthResponse(user));
        }

        return res.status(401).json({ message: "Invalid credentials" });
    } catch (error) {
        return res.status(500).json({ message: "Server error" });
    }
};

// Google OAuth Sign-In / Sign-Up
const googleAuth = async (req, res) => {
    const { credential } = req.body || {};

    if (!credential || typeof credential !== "string") {
        return res.status(400).json({ message: "Google ID token credential is required" });
    }

    const clientId = getGoogleClientId();
    if (!clientId) {
        return res.status(500).json({
            message: "Google OAuth is not configured on the server (GOOGLE_CLIENT_ID missing)",
        });
    }

    try {
        const client = new OAuth2Client(clientId);
        const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: clientId,
        });

        const payload = ticket.getPayload();
        if (!payload || !payload.sub || !payload.email) {
            return res.status(401).json({ message: "Invalid Google token payload" });
        }

        if (payload.aud !== clientId) {
            return res.status(401).json({ message: "Google token audience mismatch" });
        }

        if (payload.email_verified !== true) {
            return res.status(401).json({ message: "Google account email is not verified" });
        }

        const googleId = payload.sub;
        const normalizedEmail = payload.email.trim().toLowerCase();
        const verifiedName = (payload.name || normalizedEmail.split("@")[0]).trim();

        let user = await User.findOne({ googleId });

        if (!user) {
            const existingByEmail = await User.findOne({ email: normalizedEmail });

            if (existingByEmail) {
                if (existingByEmail.googleId && existingByEmail.googleId !== googleId) {
                    return res.status(409).json({
                        message: "This email is already linked to a different Google account",
                    });
                }

                existingByEmail.googleId = googleId;
                existingByEmail.verified = true;
                user = await existingByEmail.save();
            } else {
                // Never assign admin privileges through Google OAuth
                user = await User.create({
                    name: verifiedName,
                    email: normalizedEmail,
                    googleId,
                    role: "user",
                    verified: true,
                });
            }
        }

        return res.status(200).json(buildAuthResponse(user));
    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired Google credential" });
    }
};


// Get current authenticated user profile
const getMe = async (req, res) => {
    return res.json({
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
    });
};


// get all users  (getUsers)


const getUsers = async (req, res) => {

    try {
        const users = await User.find({}).select("-password");
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
}
}



module.exports = {
    registerUser,
    loginUser,
    googleAuth,
    getMe,
    getUsers,
};




