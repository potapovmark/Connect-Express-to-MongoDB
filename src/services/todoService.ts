import { Todo, CreateTodoInput, UpdateTodoInput } from '@/types/todo.types';

class TodoService {
  private todos: Todo[] = [
    {
      id: 1,
      text: 'Изучить Express.js REST API',
      completed: false,
      priority: 'high',
      createdAt: new Date('2024-01-01'),
    },
    {
      id: 2,
      text: 'Создать React frontend',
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

export default new TodoService();
