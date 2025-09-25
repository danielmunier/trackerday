import React, { useState, useEffect } from 'react';
import { Todo, TodoFilters } from '../../../types/todo';
import { getTodos, createTodo, updateTodo, deleteTodo } from '../../../api/todoApi';
import TodoItem from './TodoItem';
import TodoForm from './TodoForm';
import TodoListWithFolders from './TodoListWithFolders';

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


  return <TodoListWithFolders />;
};

export default TodoList;
