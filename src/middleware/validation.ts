const { body, param, query, validationResult } = require('express-validator');
import { Request, Response, NextFunction } from 'express';

export const validateCreateTodo = [
  body('text')
    .isString()
    .withMessage('Text must be a string')
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Text must contain 1 to 500 characters')
    .escape(),

  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium or high')
];

export const validateUpdateTodo = [
  body('text')
    .optional()
    .isString()
    .withMessage('Text must be a string')
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Text must contain 1 to 500 characters')
    .escape(),

  body('completed')
    .optional()
    .isBoolean()
    .withMessage('Completed field must be a boolean value'),

  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium or high')
];

export const validateTodoId = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID must be a positive integer')
];

export const validateTodoQuery = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),

  query('completed')
    .optional()
    .isBoolean()
    .withMessage('Completed parameter must be true or false'),

  query('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium or high'),

  query('search')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search query cannot exceed 100 characters')
    .escape()
];

export const handleValidationErrors = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      error: 'Validation error',
      details: errors.array().map((error: any) => ({
        field: error.type === 'field' ? error.path : 'unknown',
        message: error.msg,
        value: error.type === 'field' ? error.value : undefined
      }))
    });
  }

  next();
};

export const validateAndHandle = (validators: any[]) => {
  return [...validators, handleValidationErrors];
};
