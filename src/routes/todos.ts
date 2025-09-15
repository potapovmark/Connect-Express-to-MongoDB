import { Router } from 'express';
import { TodoController } from '@/controllers/todoController';
import {
  validateCreateTodo,
  validateUpdateTodo,
  validateTodoId,
  validateTodoQuery,
  validateAndHandle
} from '@/middleware/validation';

const router = Router();

router.get(
  '/',
  validateAndHandle(validateTodoQuery),
  TodoController.getAllTodos
);

router.get(
  '/stats',
  TodoController.getTodoStats
);

router.get(
  '/:id',
  validateAndHandle(validateTodoId),
  TodoController.getTodoById
);

router.post(
  '/',
  validateAndHandle(validateCreateTodo),
  TodoController.createTodo
);

router.put(
  '/:id',
  validateAndHandle([...validateTodoId, ...validateUpdateTodo]),
  TodoController.updateTodo
);

router.patch(
  '/:id',
  validateAndHandle([...validateTodoId, ...validateUpdateTodo]),
  TodoController.patchTodo
);

router.delete(
  '/:id',
  validateAndHandle(validateTodoId),
  TodoController.deleteTodo
);

export default router;
