const axios = require('axios');
const mongoose = require('mongoose');
const User = require('./models/User'); // Direct DB access for cleanup/verification

const BASE_URL = 'http://localhost:3001';
const TEST_EMAIL = `test_${Date.now()}@example.com`;
const TEST_PASS = 'password123';

async function runTest() {
    console.log('>>> STARTING SYSTEM TEST <<<\n');

    try {
        // 1. Signup
        console.log(`[1] Registering user: ${TEST_EMAIL}`);
        const signupRes = await axios.post(`${BASE_URL}/auth/signup`, {
            email: TEST_EMAIL,
            password: TEST_PASS
        });
        const { token, user } = signupRes.data;
        console.log('✅ Signup Successful. User ID:', user.id);
        console.log('   Initial Credits:', user.credits);

        // 2. Login
        console.log(`\n[2] Logging in...`);
        const loginRes = await axios.post(`${BASE_URL}/auth/login`, {
            email: TEST_EMAIL,
            password: TEST_PASS
        });
        if (loginRes.data.token === token) console.log('✅ Login Verified.');

        // 3. Test Oracle (Free Trial)
        console.log(`\n[3] Testing Oracle (Free Trial)...`);
        try {
            const chatRes = await axios.post(`${BASE_URL}/api/chat`, {
                year: 1990, month: 1, day: 1, hour: 12, minute: 0,
                question: "Test question for free trial?"
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('✅ Oracle Responded:', chatRes.data.answer.substring(0, 50) + '...');
            console.log('   IsFreeTrialUsed:', chatRes.data.isFreeTrialUsed);

            if (chatRes.data.isFreeTrialUsed !== true) throw new Error('Free trial flag not set!');

        } catch (e) {
            console.error('❌ Oracle Free Trial Failed:', e.response?.data || e.message);
            process.exit(1);
        }

        // 4. Test Oracle (Should Fail - No Credits)
        console.log(`\n[4] Testing Oracle again (Should Fail)...`);
        try {
            await axios.post(`${BASE_URL}/api/chat`, {
                year: 1990, month: 1, day: 1, hour: 12, minute: 0,
                question: "Second question?"
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.error('❌ Error: Request succeeded but should have failed with 402');
        } catch (e) {
            if (e.response?.status === 402) {
                console.log('✅ Correctly rejected with 402 Payment Required');
            } else {
                console.error('❌ Unexpected error:', e.message);
            }
        }

        // 5. Simulate Payment (via Debug Endpoint)
        console.log(`\n[5] Simulating Payment (Adding 5 credits via API)...`);
        await axios.post(`${BASE_URL}/api/debug/add-credits`, {
            email: TEST_EMAIL,
            amount: 5
        });
        console.log('✅ Credits added via Debug API.');

        // 6. Test Oracle (Should Succeed)
        console.log(`\n[6] Testing Oracle (Paid Credit)...`);
        try {
            const chatRes2 = await axios.post(`${BASE_URL}/api/chat`, {
                year: 1990, month: 1, day: 1, hour: 12, minute: 0,
                question: "Paid question?"
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            console.log('✅ Oracle Responded:', chatRes2.data.answer.substring(0, 50) + '...');
            console.log('   Remaining Credits:', chatRes2.data.remainingCredits);

            if (chatRes2.data.remainingCredits !== 4) console.warn('⚠️ Expected 4 credits remaining, got:', chatRes2.data.remainingCredits);

        } catch (e) {
            console.error('❌ Oracle Paid Request Failed:', e.response?.data || e.message);
        }

        console.log('\n>>> COMPLETED SUCCESSFULLY <<<');
        process.exit(0);

    } catch (err) {
        console.error('\n❌ GLOBAL TEST FAILED:', err.message);
        if (err.response) console.error('Response:', err.response.data);
        process.exit(1);
    }
}

runTest();
