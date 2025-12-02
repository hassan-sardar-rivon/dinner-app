const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const cleanupIndexes = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        const Student = mongoose.connection.collection('students');

        // Drop the old qrCodeString index
        try {
            await Student.dropIndex('qrCodeString_1');
            console.log('✓ Dropped qrCodeString_1 index');
        } catch (error) {
            if (error.code === 27) {
                console.log('✓ qrCodeString_1 index does not exist (already removed)');
            } else {
                throw error;
            }
        }

        // Optional: Remove duplicate students (uncommment if needed)
        // await Student.deleteMany({ email: 'hassan.ispr001@gmail.com' });
        // console.log('✓ Removed duplicate students');

        console.log('\nIndex cleanup completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('Error during cleanup:', error);
        process.exit(1);
    }
};

cleanupIndexes();
