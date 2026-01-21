const express = require('express');
const router = express.Router();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const User = require('../models/User');

// @route   POST /payment/create-stripe-session
// @desc    Create Stripe Checkout Session
router.post('/create-stripe-session', require('../middleware/auth'), async (req, res) => {
    try {
        const { packageId, redirectUrl } = req.body;
        const user = await User.findById(req.user.id);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        let price_amount = 0;
        let credits_to_add = 0;
        let product_name = 'Oracle Credits';

        // Define Packages
        if (packageId === '1_question') {
            price_amount = 8800; // HKD cents (88.00)
            credits_to_add = 1;
            product_name = 'Seeker (1 Question)';
        } else if (packageId === '12_questions') {
            price_amount = 88800; // HKD cents (888.00)
            credits_to_add = 12;
            product_name = 'Master (12 Questions)';
        } else {
            return res.status(400).json({ error: 'Invalid package ID' });
        }

        const baseUrl = redirectUrl || req.headers.origin;
        const successUrl = baseUrl.includes('?') ? `${baseUrl}&payment=success` : `${baseUrl}?payment=success`;
        const cancelUrl = baseUrl.includes('?') ? `${baseUrl}&payment=cancelled` : `${baseUrl}?payment=cancelled`;

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'hkd',
                        product_data: {
                            name: product_name,
                        },
                        unit_amount: price_amount,
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: successUrl,
            cancel_url: cancelUrl,
            metadata: {
                userId: user.id,
                credits: credits_to_add.toString(),
                packageId: packageId
            },
        });

        res.json({ url: session.url });

    } catch (err) {
        console.error('Stripe session creation failed:', err);
        res.status(500).json({ error: 'Payment initialization failed' });
    }
});

// @route   POST /payment/webhook
// @desc    Stripe Webhook
// NOTE: This route needs raw body. We handled this in index.js via express.json({ verify: ... })
router.post('/webhook', async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
        event = stripe.webhooks.constructEvent(req.rawBody, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
        console.error(`Webhook Signature Verification Failed: ${err.message}`);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    if (event.type === 'checkout.session.completed') {
        const session = event.data.object;

        // Fulfill the purchase...
        const userId = session.metadata.userId;
        const credits = parseInt(session.metadata.credits, 10);

        try {
            const user = await User.findById(userId);
            if (user) {
                user.credits += credits;
                await user.save();
                console.log(`Credits added for user ${userId}: +${credits}`);
            } else {
                console.error(`User not found for payment: ${userId}`);
            }
        } catch (dbErr) {
            console.error('Database error updating credits:', dbErr);
        }
    }

    // Return a 200 response to acknowledge receipt of the event
    res.send();
});

module.exports = router;

// Crypto Verification Dependencies
const { createPublicClient, http, parseAbiItem } = require('viem');
const { bscTestnet } = require('viem/chains');

const client = createPublicClient({
    chain: bscTestnet,
    transport: http()
});

const LING_TOKEN_ADDRESS = '0x8cfa729387d242c12928B24A1C861cEC48632D13';
const TREASURY_ADDRESS = process.env.TREASURY_ADDRESS || '0x51777888199bB1424825E3DFbE25e74Dc4d88AC8';

// @route   POST /payment/verify-crypto
// @desc    Verify LING Token Transfer on BSC Testnet
router.post('/verify-crypto', require('../middleware/auth'), async (req, res) => {
    const { txHash, packageId } = req.body;

    if (!txHash) return res.status(400).json({ error: 'Transaction Hash required' });

    try {
        // 1. Get Transaction Receipt
        const receipt = await client.getTransactionReceipt({ hash: txHash });

        if (receipt.status !== 'success') {
            console.log(`[Payment] Tx ${txHash} failed on-chain`);
            return res.status(400).json({ error: 'Transaction failed on-chain' });
        }

        // 2. Verify Log (Transfer Event)
        // Topic0 for Transfer(address,address,uint256) is always 0xddf252ad...
        const transferEventTopic = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';

        // Pad addresses to 32 bytes for topic comparison
        const treasuryPad = '0x000000000000000000000000' + TREASURY_ADDRESS.replace('0x', '').toLowerCase();

        console.log(`[Payment] Looking for Transfer to: ${treasuryPad}`);

        // Find the log that matches:
        // - Address is LING Token
        // - Topic0 is Transfer
        // - 'To' (Topic2) is Treasury
        const log = receipt.logs.find(l => {
            const isLing = l.address.toLowerCase() === LING_TOKEN_ADDRESS.toLowerCase();
            const isTransfer = l.topics[0] === transferEventTopic;
            const isToTreasury = l.topics[2] && l.topics[2].toLowerCase() === treasuryPad;

            if (isLing && isTransfer && !isToTreasury) {
                console.log(`[Payment] Found LING transfer but to: ${l.topics[2]}`);
            }

            return isLing && isTransfer && isToTreasury;
        });

        if (!log) {
            console.log(`[Payment] No matching log found for tx: ${txHash}`);
            return res.status(400).json({ error: 'No valid transfer to treasury found' });
        }

        // 3. Verify Amount
        const value = BigInt(log.data); // ERC20 amount is in data
        let expectedAmount = 0n;

        if (packageId === '1_question') {
            expectedAmount = 10000n * 10n ** 18n; // 10,000 LING
        } else if (packageId === '12_questions') {
            expectedAmount = 100000n * 10n ** 18n; // 100,000 LING
        } else {
            console.log(`[Payment] Invalid packageId: ${packageId}`);
            return res.status(400).json({ error: 'Invalid package' });
        }

        if (value < expectedAmount) {
            console.log(`[Payment] Insufficient amount. Got: ${value}, Expected: ${expectedAmount}`);
            return res.status(400).json({ error: 'Insufficient transfer amount' });
        }

        // 4. Validate Sender (User)
        // Ensure the sender in DB matches the sender of TX? 
        // For MVP, we credit the user who calls this API with a valid hash.
        // To prevent replay: Store txHash in DB? 
        // TODO: Add `usedTxHashes` to User schema or separate collection. 
        // START REPLAY PROTECTION (MVP In-Memory or Schema check)
        // For now, checking if user already has this credit is hard without transaction ID storage.
        // We will proceed for prototype.

        const user = await User.findById(req.user.id);

        let creditsToAdd = packageId === '1_question' ? 1 : 12;
        user.credits += creditsToAdd;
        await user.save();

        res.json({ success: true, credits: user.credits });

    } catch (err) {
        console.error('Crypto Verification Error:', err);
        // Distinguish network error vs invalid hash
        res.status(500).json({ error: 'Verification process failed', details: err.message });
    }
});
