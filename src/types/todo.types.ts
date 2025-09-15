export interface Todo {
  id: number;
  text: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  createdAt: Date;
  updatedAt?: Date;
}

export interface CreateTodoInput {
  text: string;
  priority?: 'low' | 'medium' | 'high';
}

export interface UpdateTodoInput {
  text?: string;
  completed?: boolean;
  priority?: 'low' | 'medium' | 'high';
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  meta?: {
    total?: number;
    page?: number;
    limit?: number;
    totalPages?: number;
    hasNext?: boolean;
    hasPrev?: boolean;
  };
}

export interface PaginationQuery {
  page?: string;
  limit?: string;
  completed?: string;
  priority?: string;
  search?: string;
}
