import { Request, Response, NextFunction } from 'express';
import { Todo, CreateTodoInput, UpdateTodoInput, ApiResponse, PaginationQuery } from '@/models/Todo';

class TodoService {
  private todos: Todo[] = [
    {
      id: 1,
      text: 'Learn Express.js REST API',
      completed: false,
      priority: 'high',
      createdAt: new Date('2024-01-01'),
    },
    {
      id: 2,
      text: 'Create React frontend',
      completed: false,
      priority: 'medium',
      createdAt: new Date('2024-01-02'),
    }
  ];

  private nextId = 3;

  getTodos(options: {
    completed?: boolean;
    priority?: string;
    search?: string;
    page?: number;
    limit?: number;
  } = {}) {
    let filtered = [...this.todos];

    if (options.completed !== undefined) {
      filtered = filtered.filter(todo => todo.completed === options.completed);
    }

    if (options.priority) {
      filtered = filtered.filter(todo => todo.priority === options.priority);
    }

    if (options.search) {
      const searchLower = options.search.toLowerCase();
      filtered = filtered.filter(todo =>
        todo.text.toLowerCase().includes(searchLower)
      );
    }

    const page = options.page || 1;
    const limit = options.limit || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;

    const paginatedTodos = filtered.slice(startIndex, endIndex);

    return {
      todos: paginatedTodos,
      meta: {
        total: filtered.length,
        page,
        limit,
        totalPages: Math.ceil(filtered.length / limit),
        hasNext: endIndex < filtered.length,
        hasPrev: page > 1
      }
    };
  }

  getTodoById(id: number): Todo | null {
    return this.todos.find(todo => todo.id === id) || null;
  }

  createTodo(input: CreateTodoInput): Todo {
    const newTodo: Todo = {
      id: this.nextId++,
      text: input.text.trim(),
      completed: false,
      priority: input.priority || 'medium',
      createdAt: new Date()
    };

    this.todos.push(newTodo);
    return newTodo;
  }

  updateTodo(id: number, input: UpdateTodoInput): Todo | null {
    const todoIndex = this.todos.findIndex(todo => todo.id === id);

    if (todoIndex === -1) {
      return null;
    }

    const updatedTodo: Todo = {
      ...this.todos[todoIndex],
      ...input,
      updatedAt: new Date()
    };

    if (input.text) {
      updatedTodo.text = input.text.trim();
    }

    this.todos[todoIndex] = updatedTodo;
    return updatedTodo;
  }

  deleteTodo(id: number): boolean {
    const initialLength = this.todos.length;
    this.todos = this.todos.filter(todo => todo.id !== id);
    return this.todos.length !== initialLength;
  }

  getStats() {
    const total = this.todos.length;
    const completed = this.todos.filter(todo => todo.completed).length;
    const pending = total - completed;

    const byPriority = this.todos.reduce((acc, todo) => {
      acc[todo.priority] = (acc[todo.priority] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      total,
      completed,
      pending,
      byPriority
    };
  }
}

const todoService = new TodoService();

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
          error: 'Todo not found',
          message: `Todo with ID ${id} does not exist`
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
        message: 'Todo created successfully'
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
          error: 'Todo not found',
          message: `Todo with ID ${id} does not exist`
        });
      }

      const response: ApiResponse = {
        success: true,
        data: updatedTodo,
        message: 'Todo updated successfully'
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
          error: 'No valid fields provided for update'
        });
      }

      const updatedTodo = todoService.updateTodo(id, filteredUpdates);

      if (!updatedTodo) {
        return res.status(404).json({
          success: false,
          error: 'Todo not found',
          message: `Todo with ID ${id} does not exist`
        });
      }

      const response: ApiResponse = {
        success: true,
        data: updatedTodo,
        message: 'Todo updated successfully'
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
          error: 'Todo not found',
          message: `Todo with ID ${id} does not exist`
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
