import express from 'express';
import { createDriver, login, logout, me, register } from '../controllers/auth.controller.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.get('/me', me);
router.post('/drivers', requireAdmin, createDriver);

export default router;
