import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';

// Import Routes
import authRoutes from './routes/authRoutes.js';
import contentRoutes from './routes/contentRoutes.js';
import publicRoutes from './routes/publicRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('src/uploads'));
app.use('/api/content', contentRoutes);
app.use('/api/public/content', publicRoutes);

// Health Check
app.get('/health', (req, res) => {
    res.status(200).json({ message: 'Content Broadcasting System API is running smoothly!' });
});

// Use Routes
app.use('/api/auth', authRoutes); // Yahan routes link kiye hain

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});