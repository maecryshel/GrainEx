import { Response } from 'express';
import { ApiResponse } from '../models/types';

export function ok<T>(res: Response, data: T, message?: string): Response {
  return res.status(200).json({ success: true, data, message } as ApiResponse<T>);
}

export function created<T>(res: Response, data: T, message?: string): Response {
  return res.status(201).json({ success: true, data, message } as ApiResponse<T>);
}

export function badRequest(res: Response, message: string, errors?: string[]): Response {
  return res.status(400).json({ success: false, message, errors } as ApiResponse);
}

export function unauthorized(res: Response, message = 'Unauthorized'): Response {
  return res.status(401).json({ success: false, message } as ApiResponse);
}

export function forbidden(res: Response, message = 'Forbidden'): Response {
  return res.status(403).json({ success: false, message } as ApiResponse);
}

export function notFound(res: Response, message = 'Not found'): Response {
  return res.status(404).json({ success: false, message } as ApiResponse);
}

export function serverError(res: Response, message = 'Internal server error'): Response {
  return res.status(500).json({ success: false, message } as ApiResponse);
}
