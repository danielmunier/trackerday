import React, { useState, useEffect } from 'react';
import { Todo, TodoFilters } from '../../../types/todo';
import { getTodos, createTodo, updateTodo, deleteTodo } from '../../../api/todoApi';
import TodoItem from './TodoItem';
import TodoForm from './TodoForm';

const TodoList: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters] = useState<TodoFilters>({});
  const [showCompleted] = useState(true);

  // Load todos when component mounts or filters change
  useEffect(() => {
    loadTodos();
    // Create some test todos if none exist
    createTestTodos();
  }, [filters, showCompleted]);

  const createTestTodos = async () => {
    const existingTodos = await getTodos();
    if (existingTodos.length === 0) {
      const testTodos = [
        { title: 'Complete project documentation' },
        { title: 'Fix scroll issue' },
        { title: 'Add dark mode support' },
        { title: 'Optimize performance' },
        { title: 'Add keyboard shortcuts' },
      ];
      
      for (const todo of testTodos) {
        await createTodo(todo);
      }
      loadTodos();
    }
  };

  const loadTodos = async () => {
    setLoading(true);
    try {
      const currentFilters: TodoFilters = {
        ...filters,
        completed: showCompleted ? undefined : false, // Show all todos (completed and pending)
      };
      
      const todosData = await getTodos(currentFilters);
      setTodos(todosData);
    } catch (error) {
      console.error('Error loading todos:', error);
    } finally {
      setLoading(false);
    }
  };


  const handleCreateTodo = async (todoData: { title: string }) => {
    try {
      await createTodo(todoData);
      loadTodos();
    } catch (error) {
      console.error('Error creating todo:', error);
    }
  };

  const handleUpdateTodo = async (id: string, updates: Partial<Todo>) => {
    try {
      await updateTodo({ id, ...updates });
      loadTodos();
    } catch (error) {
      console.error('Error updating todo:', error);
    }
  };

  const handleDeleteTodo = async (id: string) => {
    try {
      await deleteTodo(id);
      loadTodos();
    } catch (error) {
      console.error('Error deleting todo:', error);
    }
  };

  const toggleCompleted = async (id: string, completed: boolean) => {
    await handleUpdateTodo(id, { completed });
  };


  return (
    <div className="w-full min-h-full flex flex-col  enhanced-blur rounded-lg">
      {/* Stats */}

      {/* Add Todo Form */}
      <div className="mb-2">
        <TodoForm onSubmit={handleCreateTodo} />
      </div>

      {/* Todo List */}
      <div className="flex-1 todo-scroll-container" style={{ maxHeight: '280px' }}>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
          </div>
        ) : todos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-white/50">
            <svg className="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-sm">No tasks yet</p>
            <p className="text-xs mt-1">Create your first task above</p>
          </div>
        ) : (
          <div className="space-y-2">
            {todos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onUpdate={handleUpdateTodo}
                onDelete={handleDeleteTodo}
                onToggleCompleted={toggleCompleted}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TodoList;
