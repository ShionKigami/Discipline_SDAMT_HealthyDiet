import { Request, Response } from 'express';
import { authService } from '../services/authService';
import { AuthRequest } from '../middleware/authMiddleware';

export const authController = {
  async register(req: Request, res: Response) {
    try {
      const { email, password, profile } = req.body;
      const result = await authService.register(email, password, profile);
      res.json(result);
    } catch (e: any) {
      res.status(400).json({ message: e.message });
    }
  },

  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      const result = await authService.login(email, password);
      res.json(result);
    } catch (e: any) {
      res.status(401).json({ message: e.message });
    }
  },

  async me(req: AuthRequest, res: Response) {
    try {
      const result = await authService.me(req.userId!);
      res.json(result);
    } catch (e: any) {
      res.status(404).json({ message: e.message });
    }
  },
};
