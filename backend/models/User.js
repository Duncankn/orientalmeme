const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        unique: true,
        sparse: true,
        lowercase: true,
        trim: true
    },
    passwordHash: {
        type: String
    },
    walletAddress: {
        type: String,
        unique: true,
        sparse: true,
        lowercase: true
    },
    googleId: {
        type: String,
        unique: true,
        sparse: true
    },
    credits: {
        type: Number,
        default: 0
    },
    isFreeTrialUsed: {
        type: Boolean,
        default: false
    },
    usedTxHashes: [{
        type: String
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('User', userSchema);
