import mongoose, { Document, Schema } from 'mongoose';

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

export interface ITodo extends Document {
  text: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  createdAt: Date;
  updatedAt?: Date;
}

const todoSchema = new Schema<ITodo>({
  text: {
    type: String,
    required: [true, 'Task text is required'],
    trim: true,
    minlength: [1, 'Task text cannot be empty'],
    maxlength: [500, 'Task text cannot exceed 500 characters']
  },
  completed: {
    type: Boolean,
    default: false
  },
  priority: {
    type: String,
    enum: {
      values: ['low', 'medium', 'high'],
      message: 'Priority must be low, medium or high'
    },
    default: 'medium'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: {
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  },
  versionKey: false
});

todoSchema.index({ completed: 1 });
todoSchema.index({ priority: 1 });
todoSchema.index({ createdAt: -1 });
todoSchema.index({ text: 'text' });

todoSchema.pre('save', function(next) {
  if (this.isModified() && !this.isNew) {
    this.updatedAt = new Date();
  }
  next();
});

todoSchema.statics.findByPriority = function(priority: string) {
  return this.find({ priority });
};

todoSchema.statics.findCompleted = function() {
  return this.find({ completed: true });
};

todoSchema.statics.findPending = function() {
  return this.find({ completed: false });
};

todoSchema.statics.searchByText = function(searchText: string) {
  return this.find({
    $text: { $search: searchText }
  });
};

todoSchema.virtual('isOverdue').get(function() {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  return !this.completed && this.createdAt < sevenDaysAgo;
});

todoSchema.methods.toggle = function() {
  this.completed = !this.completed;
  return this.save();
};

todoSchema.methods.markAsCompleted = function() {
  this.completed = true;
  return this.save();
};

todoSchema.methods.markAsPending = function() {
  this.completed = false;
  return this.save();
};

todoSchema.set('toJSON', {
  virtuals: true,
  transform: function(doc, ret: any) {
    delete ret.__v;
    return ret;
  }
});

const Todo = mongoose.model<ITodo>('Todo', todoSchema);

export default Todo;
