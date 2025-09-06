import { Express } from 'express';
import { User } from '@shared/schema';

declare global {
  namespace Express {
    interface Request {
      imageBase64?: string;
      user?: User;
      userId?: string;
    }
  }
}