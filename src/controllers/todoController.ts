import { Request, Response, NextFunction } from 'express';
import todoService from '@/services/todoService';
import { ApiResponse, PaginationQuery } from '@/types/todo.types';

export class TodoController {
  static getAllTodos = (req: Request, res: Response, next: NextFunction) => {
    try {
      const query = req.query as PaginationQuery;

      const options = {
        page: parseInt(query.page || '1'),
        limit: parseInt(query.limit || '10'),
        completed: query.completed === 'true' ? true :
                  query.completed === 'false' ? false : undefined,
        priority: query.priority,
        search: query.search
      };

      const result = todoService.getTodos(options);

      const response: ApiResponse = {
        success: true,
        data: result.todos,
        meta: result.meta
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  static getTodoById = (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const todo = todoService.getTodoById(id);

      if (!todo) {
        return res.status(404).json({
          success: false,
          error: 'Todo не найден',
          message: `Todo с ID ${id} не существует`
        });
      }

      const response: ApiResponse = {
        success: true,
        data: todo
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  static createTodo = (req: Request, res: Response, next: NextFunction) => {
    try {
      const { text, priority } = req.body;

      const newTodo = todoService.createTodo({ text, priority });

      const response: ApiResponse = {
        success: true,
        data: newTodo,
        message: 'Todo успешно создан'
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };

  static updateTodo = (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const { text, completed, priority } = req.body;

      const updatedTodo = todoService.updateTodo(id, { text, completed, priority });

      if (!updatedTodo) {
        return res.status(404).json({
          success: false,
          error: 'Todo не найден',
          message: `Todo с ID ${id} не существует`
        });
      }

      const response: ApiResponse = {
        success: true,
        data: updatedTodo,
        message: 'Todo успешно обновлен'
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  static patchTodo = (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;

      const filteredUpdates = Object.keys(updates)
        .filter(key => updates[key] !== undefined)
        .reduce((obj, key) => {
          obj[key] = updates[key];
          return obj;
        }, {} as any);

      if (Object.keys(filteredUpdates).length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Не предоставлено валидных полей для обновления'
        });
      }

      const updatedTodo = todoService.updateTodo(id, filteredUpdates);

      if (!updatedTodo) {
        return res.status(404).json({
          success: false,
          error: 'Todo не найден',
          message: `Todo с ID ${id} не существует`
        });
      }

      const response: ApiResponse = {
        success: true,
        data: updatedTodo,
        message: 'Todo успешно обновлен'
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };

  static deleteTodo = (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = parseInt(req.params.id);
      const deleted = todoService.deleteTodo(id);

      if (!deleted) {
        return res.status(404).json({
          success: false,
          error: 'Todo не найден',
          message: `Todo с ID ${id} не существует`
        });
      }

      res.status(204).end();
    } catch (error) {
      next(error);
    }
  };

  static getTodoStats = (req: Request, res: Response, next: NextFunction) => {
    try {
      const stats = todoService.getStats();

      const response: ApiResponse = {
        success: true,
        data: stats
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };
}
