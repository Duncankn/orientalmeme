const axios = require('axios');

async function testBackend() {
    const API_URL = 'http://localhost:3001';

    try {
        // 1. Register/Login to get Token
        console.log("Logging in...");
        const loginRes = await axios.post(`${API_URL}/auth/signup`, {
            email: `test${Date.now()}@example.com`,
            password: 'password123'
        }).catch(async (e) => {
            // If signup fails (user exists), try login
            return await axios.post(`${API_URL}/auth/login`, {
                email: `test${Date.now()}@example.com`, // Actually need consistent email for login fallback, simplifying:
                password: 'password123'
            });
        });

        // Just force a fresh user for simplicity
        const token = loginRes.data.token;
        console.log("Logged in. Token acquired.");

        // 2. Add Credits (using debug endpoint)
        console.log("Adding credits...");
        await axios.post(`${API_URL}/api/debug/add-credits`, {
            email: loginRes.data.user.email,
            amount: 5
        });

        // 3. Test Chat
        console.log("Sending Bazi Question...");
        const chatRes = await axios.post(`${API_URL}/api/chat`, {
            year: 1990,
            month: 5,
            day: 15,
            hour: 10,
            minute: 30,
            question: "What is my career outlook this year?"
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });

        console.log("Response Received:");
        console.log("---------------------------------------------------");
        console.log(chatRes.data.answer);
        console.log("---------------------------------------------------");
        console.log("Remaining Credits:", chatRes.data.remainingCredits);

    } catch (error) {
        console.error("Test Failed:");
        if (error.response) {
            console.error("Status:", error.response.status);
            console.error("Data:", error.response.data);
        } else {
            console.error(error.message);
        }
    }
}

testBackend();
