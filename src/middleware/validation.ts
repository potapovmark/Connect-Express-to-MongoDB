const { body, param, query, validationResult } = require('express-validator');
import { Request, Response, NextFunction } from 'express';

export const validateCreateTodo = [
  body('text')
    .isString()
    .withMessage('Текст должен быть строкой')
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Текст должен содержать от 1 до 500 символов')
    .escape(),

  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Приоритет должен быть low, medium или high')
];

export const validateUpdateTodo = [
  body('text')
    .optional()
    .isString()
    .withMessage('Текст должен быть строкой')
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Текст должен содержать от 1 до 500 символов')
    .escape(),

  body('completed')
    .optional()
    .isBoolean()
    .withMessage('Поле completed должно быть булевым значением'),

  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Приоритет должен быть low, medium или high')
];

export const validateTodoId = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('ID должен быть положительным целым числом')
];

export const validateTodoQuery = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Страница должна быть положительным целым числом'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Лимит должен быть от 1 до 100'),

  query('completed')
    .optional()
    .isBoolean()
    .withMessage('Параметр completed должен быть true или false'),

  query('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Приоритет должен быть low, medium или high'),

  query('search')
    .optional()
    .isString()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Поисковый запрос не может превышать 100 символов')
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
      error: 'Ошибка валидации',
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
