import { Request, Response, NextFunction } from 'express';
import { HttpError } from '../utils/httpError';

/**
 * Middleware to validate that specific params are strings
 * Usage: validateParams(['id', 'userId'])
 */
export const validateParams = (paramNames: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    for (const paramName of paramNames) {
      const value = req.params[paramName];
      
      if (!value || typeof value !== 'string') {
        throw new HttpError(400, `Invalid ${paramName} parameter`);
      }
    }
    
    next();
  };
};

/**
 * Shorthand for validating single 'id' param
 * Usage: validateId
 */
export const validateId = validateParams(['id']);
