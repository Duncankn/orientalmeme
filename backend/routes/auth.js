const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Helper: Generate JWT
const generateToken = (userId) => {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// @route   POST /auth/signup
// @desc    Register with Email/Password
router.post('/signup', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check if user exists
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ error: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        user = new User({
            email,
            passwordHash
        });

        await user.save();

        const token = generateToken(user._id);
        res.json({ token, user: { id: user._id, email: user.email, credits: user.credits } });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// @route   POST /auth/login
// @desc    Login with Email/Password
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        // Validate password
        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) {
            return res.status(400).json({ error: 'Invalid credentials' });
        }

        const token = generateToken(user._id);
        res.json({ token, user: { id: user._id, email: user.email, credits: user.credits } });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// @route   POST /auth/wallet-login
// @desc    Login/Register with Wallet (SIWE simplified)
router.post('/wallet-login', async (req, res) => {
    try {
        const { address } = req.body;
        // TODO: Verify signature here (using viem or just trusting client for prototype phase first, 
        // but typically we verify `message` and `signature`).
        // For now, we assume the frontend verified it via RainbowKit/SIWE before calling this, 
        // OR we can add verification logic if SIWE message is passed.

        let user = await User.findOne({ walletAddress: address.toLowerCase() });

        if (!user) {
            user = new User({
                walletAddress: address.toLowerCase()
            });
            await user.save();
        }

        const token = generateToken(user._id);
        res.json({ token, user: { id: user._id, walletAddress: user.walletAddress, credits: user.credits } });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// @route   POST /auth/google
// @desc    Login with Google
router.post('/google', async (req, res) => {
    try {
        const { token } = req.body;
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const { email, sub: googleId } = ticket.getPayload();

        let user = await User.findOne({ googleId });
        if (!user) {
            // Check if email exists (link account)
            user = await User.findOne({ email });
            if (user) {
                user.googleId = googleId;
                await user.save();
            } else {
                user = new User({
                    email,
                    googleId
                });
                await user.save();
            }
        }

        const jwtToken = generateToken(user._id);
        res.json({ token: jwtToken, user: { id: user._id, email: user.email, credits: user.credits } });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Google auth failed' });
    }
});

// @route   GET /auth/me
// @desc    Get current user
router.get('/me', require('../middleware/auth'), async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-passwordHash');
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
