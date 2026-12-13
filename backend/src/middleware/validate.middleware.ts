import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';

/** Validates `req.body` against a Zod schema and replaces it with parsed output. */
export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return next(parsed.error);
    }
    req.body = parsed.data;
    next();
  };
}
