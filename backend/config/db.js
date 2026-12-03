const mongoose = require('mongoose');

const connectDb = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error('MONGO_URI environment variable is not set');
        }
        await mongoose.connect(process.env.MONGO_URI, {
            dbName: 'webscraper',
        });
        console.log(`MongoDB connected (database: ${mongoose.connection.name})`);
    } catch (error) {
        console.error('Error connecting to MongoDB:', error.message);
        process.exit(1);
    }
};

module.exports = connectDb;