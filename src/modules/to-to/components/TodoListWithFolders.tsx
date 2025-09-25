import React, { useState, useEffect } from 'react';
import { Todo,  FolderWithTodos } from '../../../types/todo';
import { getTodos, createTodo, updateTodo, deleteTodo } from '../../../api/todoApi';
import { getFoldersWithTodos, createFolder, updateFolder, deleteFolder } from '../../../api/folderApi';
import TodoItem from './TodoItem';
import TodoForm from './TodoForm';
import FolderForm from './FolderForm';

const TodoListWithFolders: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [folders, setFolders] = useState<FolderWithTodos[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [showFolderForm, setShowFolderForm] = useState(false);
  const [editingFolder, setEditingFolder] = useState<FolderWithTodos | null>(null);

  // Load data when component mounts
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const foldersData = await getFoldersWithTodos();
      setFolders(foldersData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load todos when selected folder changes
  useEffect(() => {
    loadTodos();
  }, [selectedFolderId]);

  const loadTodos = async () => {
    setLoading(true);
    try {
      // If selectedFolderId is null, show all todos
      // If selectedFolderId is a specific folder, show only that folder's todos
      const todosData = selectedFolderId === null 
        ? await getTodos() // Show all todos when "All Tasks" is selected
        : await getTodos({ folderId: selectedFolderId }); // Show specific folder's todos
      setTodos(todosData);
    } catch (error) {
      console.error('Error loading todos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTodo = async (todoData: { title: string; folderId?: string }) => {
    try {
      await createTodo(todoData);
      await loadTodos();
      await loadData(); // Reload folders to update counts
    } catch (error) {
      console.error('Error creating todo:', error);
    }
  };

  const handleUpdateTodo = async (id: string, updates: Partial<Todo>) => {
    try {
      await updateTodo({ id, ...updates });
      await loadTodos();
      await loadData(); // Reload folders to update counts
    } catch (error) {
      console.error('Error updating todo:', error);
    }
  };

  const handleDeleteTodo = async (id: string) => {
    try {
      await deleteTodo(id);
      await loadTodos();
      await loadData(); // Reload folders to update counts
    } catch (error) {
      console.error('Error deleting todo:', error);
    }
  };

  const toggleCompleted = async (id: string, completed: boolean) => {
    await handleUpdateTodo(id, { completed });
  };

  const handleCreateFolder = async (folderData: { name: string; color: string }) => {
    try {
      await createFolder(folderData);
      loadData();
      setShowFolderForm(false);
    } catch (error) {
      console.error('Error creating folder:', error);
    }
  };

  const handleUpdateFolder = async (folderData: { name: string; color: string }) => {
    if (!editingFolder) return;
    
    try {
      await updateFolder({ id: editingFolder.id, ...folderData });
      loadData();
      setEditingFolder(null);
    } catch (error) {
      console.error('Error updating folder:', error);
    }
  };

  const handleDeleteFolder = async (folderId: string) => {
    try {
      // First, delete all todos from this folder
      const todosInFolder = todos.filter(todo => todo.folderId === folderId);
      for (const todo of todosInFolder) {
        await deleteTodo(todo.id);
      }
      
      // Update the todos state immediately to remove deleted todos from UI
      setTodos(prevTodos => prevTodos.filter(todo => todo.folderId !== folderId));
      
      // Then delete the folder
      await deleteFolder(folderId);
      await loadData();
      
      // If we were viewing this folder, switch to "All Tasks"
      if (selectedFolderId === folderId) {
        setSelectedFolderId(null);
      }
    } catch (error) {
      console.error('Error deleting folder:', error);
    }
  };

  const handleEditFolder = (folder: FolderWithTodos) => {
    setEditingFolder(folder);
  };

  const handleCancelFolderForm = () => {
    setShowFolderForm(false);
    setEditingFolder(null);
  };


  const handleMoveTodoToFolder = async (todoId: string, folderId: string | null) => {
    try {
      await updateTodo({ id: todoId, folderId: folderId || undefined });
      await loadTodos();
      await loadData(); // Reload folders to update counts
    } catch (error) {
      console.error('Error moving todo to folder:', error);
    }
  };

  const getCurrentFolderName = () => {
    if (selectedFolderId === null) return 'All Tasks';
    const folder = folders.find(f => f.id === selectedFolderId);
    return folder ? folder.name : 'All Tasks';
  };


  return (
    <div className="w-full min-h-full flex flex-col enhanced-blur rounded-lg">
      {/* Header with folder selection */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-white/90">
              {getCurrentFolderName()}
            </h2>
            {selectedFolderId && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleEditFolder(folders.find(f => f.id === selectedFolderId)!)}
                  className="p-1 text-white/50 hover:text-white hover:bg-white/10 rounded transition-colors"
                  title="Edit folder"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                    />
                  </svg>
                </button>
                <button
                  onClick={() => handleDeleteFolder(selectedFolderId)}
                  className="p-1 text-white/50 hover:text-red-400 hover:bg-red-500/10 rounded transition-colors"
                  title="Delete folder"
                >
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                </button>
              </div>
            )}
          </div>
          <button
            onClick={() => setShowFolderForm(true)}
            className="px-3 py-1 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 text-sm rounded-lg transition-colors"
          >
            + New Folder
          </button>
        </div>

        {/* Folder Header */}
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-white/80">Folders</span>
        </div>

        {/* Folder Grid */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          {/* All Tasks Button */}
          <div
            className="flex items-center"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const todoId = e.dataTransfer.getData('text/plain');
              if (todoId) {
                handleMoveTodoToFolder(todoId, null);
              }
            }}
          >
            <button
              onClick={() => setSelectedFolderId(null)}
              className={`w-full px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-2 ${
                selectedFolderId === null
                  ? 'bg-white/20 text-white border-2 border-white/40'
                  : 'bg-white/10 text-white/70 hover:bg-white/15'
              }`}
            >
              <div className="w-3 h-3 rounded-full bg-gray-400" />
              <span className="flex-1 text-left">All Tasks</span>
              {selectedFolderId === null && (
                <span className="text-xs">✓</span>
              )}
            </button>
          </div>

          {/* Folder Buttons */}
          {folders.map((folder) => (
            <div
              key={folder.id}
              className="flex items-center"
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const todoId = e.dataTransfer.getData('text/plain');
                if (todoId) {
                  handleMoveTodoToFolder(todoId, folder.id);
                }
              }}
            >
              <button
                onClick={() => setSelectedFolderId(folder.id)}
                className={`w-full px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-2 ${
                  selectedFolderId === folder.id
                    ? 'bg-white/20 text-white border-2 border-white/40'
                    : 'bg-white/10 text-white/70 hover:bg-white/15'
                }`}
              >
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: folder.color }}
                />
                <span className="flex-1 text-left truncate">{folder.name}</span>
                <span className="text-xs text-white/60">({folder.todoCount})</span>
                {selectedFolderId === folder.id && (
                  <span className="text-xs">✓</span>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Folder Form */}
      {showFolderForm && (
        <div className="mb-4">
          <FolderForm
            onSubmit={handleCreateFolder}
            onCancel={handleCancelFolderForm}
          />
        </div>
      )}

      {/* Edit Folder Form */}
      {editingFolder && (
        <div className="mb-4">
          <FolderForm
            onSubmit={handleUpdateFolder}
            onCancel={handleCancelFolderForm}
            initialData={editingFolder}
            isEditing={true}
          />
        </div>
      )}

      {/* Add Todo Form - Always show */}
      <div className="mb-4">
        <TodoForm
          onSubmit={(todoData) => handleCreateTodo({
            ...todoData,
            folderId: selectedFolderId || undefined
          })}
        />
      </div>

      {/* Todo List */}
      <div className="flex-1 todo-scroll-container" style={{ maxHeight: '400px' }}>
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
                onMoveToFolder={handleMoveTodoToFolder}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TodoListWithFolders;
