import express from 'express';
import { getLiveContent } from '../controllers/publicController.js';

const router = express.Router();

// Public route: No authentication required
router.get('/live/:subject', getLiveContent);

export default router;