/**
 * Seeder for the users collection.
 * Run standalone: node seeder.js (loads config/.env and connects).
 * Or called from server.js after DB connection opens.
 */

const path = require('path');
const mongoose = require('mongoose');

require('dotenv').config({ path: path.join(__dirname, 'config', '.env') });

const User = require('./models/User');

const users = [
    { name: 'John Doe', email: 'john.doe@example.com', age: 30 },
    { name: 'Jane Doe', email: 'jane.doe@example.com', age: 25 }
];

async function seeder() {
    try {
        await User.insertMany(users);
        console.log('Users seeded successfully');
    } catch (err) {
        console.error('Error seeding users:', err.message);
        if (err.message && (err.message.includes('SSL') || err.message.includes('tlsv1'))) {
            console.error('Tip: In MongoDB Atlas go to Network Access → Add IP Address (or 0.0.0.0/0 for testing).');
        }
    } finally {
        if (require.main === module && mongoose.connection.readyState === 1) {
            await mongoose.disconnect();
        }
    }
}

// If run directly (node seeder.js), connect then seed. Same options as server for Atlas SSL.
if (require.main === module) {
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/rest_api_db';
    const opts = { serverSelectionTimeoutMS: 10000 };
    if (uri.includes('mongodb+srv://')) opts.family = 4;
    mongoose.connect(uri, opts).then(() => seeder()).catch((err) => {
        console.error('Connection failed:', err.message);
        process.exit(1);
    });
}

module.exports = seeder;