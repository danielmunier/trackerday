import { Todo, CreateTodoRequest, UpdateTodoRequest, TodoFilters } from '../types/todo';

const STORAGE_KEY = 'trackerday_todos';

// Helper function to get todos from localStorage
const getTodosFromStorage = (): Todo[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    
    const todos = JSON.parse(stored);
    // Convert date strings back to Date objects
    return todos.map((todo: any) => ({
      ...todo,
      createdAt: new Date(todo.createdAt),
      updatedAt: new Date(todo.updatedAt),
      dueDate: todo.dueDate ? new Date(todo.dueDate) : undefined,
    }));
  } catch (error) {
    console.error('Error loading todos from storage:', error);
    return [];
  }
};

// Helper function to save todos to localStorage
const saveTodosToStorage = (todos: Todo[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (error) {
    console.error('Error saving todos to storage:', error);
  }
};

// Generate unique ID
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// POST - Create a new todo
export const createTodo = async (todoData: CreateTodoRequest): Promise<Todo> => {
  const todos = getTodosFromStorage();
  
  const newTodo: Todo = {
    id: generateId(),
    title: todoData.title,
    description: todoData.description || '',
    completed: false,
    priority: todoData.priority || 'medium',
    createdAt: new Date(),
    updatedAt: new Date(),
    dueDate: todoData.dueDate,
    folderId: todoData.folderId,
  };
  
  todos.push(newTodo);
  saveTodosToStorage(todos);
  
  return newTodo;
};

// GET - Get all todos with optional filtering
export const getTodos = async (filters?: TodoFilters): Promise<Todo[]> => {
  let todos = getTodosFromStorage();
  
  if (filters) {
    // Filter by completion status
    if (filters.completed !== undefined) {
      todos = todos.filter(todo => todo.completed === filters.completed);
    }
    
    // Filter by priority
    if (filters.priority) {
      todos = todos.filter(todo => todo.priority === filters.priority);
    }
    
    // Filter by search term
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      todos = todos.filter(todo => 
        todo.title.toLowerCase().includes(searchTerm) ||
        todo.description?.toLowerCase().includes(searchTerm)
      );
    }
    
    // Filter by folder
    if (filters.folderId !== undefined) {
      if (filters.folderId === null) {
        // Show todos without folders
        todos = todos.filter(todo => !todo.folderId);
      } else {
        // Show todos in specific folder
        todos = todos.filter(todo => todo.folderId === filters.folderId);
      }
    }
  }
  
  // Sort by priority (high -> medium -> low) and then by creation date
  todos.sort((a, b) => {
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    const aPriority = priorityOrder[a.priority];
    const bPriority = priorityOrder[b.priority];
    
    if (aPriority !== bPriority) {
      return bPriority - aPriority;
    }
    
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
  
  return todos;
};

// GET - Get a single todo by ID
export const getTodoById = async (id: string): Promise<Todo | null> => {
  const todos = getTodosFromStorage();
  return todos.find(todo => todo.id === id) || null;
};

// PATCH - Update an existing todo
export const updateTodo = async (updateData: UpdateTodoRequest): Promise<Todo | null> => {
  const todos = getTodosFromStorage();
  const todoIndex = todos.findIndex(todo => todo.id === updateData.id);
  
  if (todoIndex === -1) {
    return null;
  }
  
  const existingTodo = todos[todoIndex];
  const updatedTodo: Todo = {
    ...existingTodo,
    ...updateData,
    updatedAt: new Date(),
  };
  
  todos[todoIndex] = updatedTodo;
  saveTodosToStorage(todos);
  
  return updatedTodo;
};

// DELETE - Delete a todo (bonus function)
export const deleteTodo = async (id: string): Promise<boolean> => {
  const todos = getTodosFromStorage();
  const filteredTodos = todos.filter(todo => todo.id !== id);
  
  if (filteredTodos.length === todos.length) {
    return false; // Todo not found
  }
  
  saveTodosToStorage(filteredTodos);
  return true;
};

// GET - Get todo statistics
export const getTodoStats = async (): Promise<{
  total: number;
  completed: number;
  pending: number;
  highPriority: number;
  overdue: number;
}> => {
  const todos = getTodosFromStorage();
  const now = new Date();
  
  return {
    total: todos.length,
    completed: todos.filter(todo => todo.completed).length,
    pending: todos.filter(todo => !todo.completed).length,
    highPriority: todos.filter(todo => todo.priority === 'high' && !todo.completed).length,
    overdue: todos.filter(todo => 
      todo.dueDate && 
      new Date(todo.dueDate) < now && 
      !todo.completed
    ).length,
  };
};
