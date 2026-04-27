import express from 'express';
// Naye functions ko import list mein add karo
import { uploadContent, getPendingContent, reviewContent } from '../controllers/contentController.js';
import { authenticateToken, authorizeRole } from '../middlewares/authMiddleware.js';
import { upload } from '../middlewares/uploadMiddleware.js';

const router = express.Router();

// Teacher routes
router.post('/upload', authenticateToken, authorizeRole('teacher'), upload.single('file'), uploadContent);

// Principal routes
router.get('/pending', authenticateToken, authorizeRole('principal'), getPendingContent);
router.put('/review/:id', authenticateToken, authorizeRole('principal'), reviewContent);

export default router;