const axios = require('axios');
const crypto = require('crypto');

async function run() {
    try {
        const email = `test${crypto.randomBytes(4).toString('hex')}@example.com`;
        const password = 'password123';

        console.log(`Registering user: ${email}...`);

        // 1. Signup
        const authRes = await axios.post('http://localhost:3001/auth/signup', {
            email,
            password
        });

        const { token } = authRes.data;
        console.log('Got token:', token.substring(0, 10) + '...');

        // 2. Chat
        console.log('Sending chat request...');
        const chatRes = await axios.post('http://localhost:3001/api/chat', {
            year: 1990,
            month: 5,
            day: 15,
            hour: 10,
            minute: 30,
            question: "What is my fortune?"
        }, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        console.log('Chat Response:', chatRes.data);

    } catch (e) {
        if (e.response) {
            console.error('Error Status:', e.response.status);
            console.error('Error Data:', e.response.data);
        } else {
            console.error('Error:', e.message);
        }
    }
}

run();
