import { Router } from 'express';
import * as AuthController from '../controllers/auth';

const router = Router();

router.post('/login', AuthController.login);
router.post('/logout', AuthController.logout);
router.post('/refresh', AuthController.refreshToken);

export default router;
