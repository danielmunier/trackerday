import { Folder, FolderWithTodos, CreateFolderRequest, UpdateFolderRequest } from '../types/todo';
import { getTodos } from './todoApi';

const STORAGE_KEY = 'trackerday_folders';

// Helper function to get folders from localStorage
const getFoldersFromStorage = (): Folder[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    
    const folders = JSON.parse(stored);
    // Convert date strings back to Date objects
    return folders.map((folder: any) => ({
      ...folder,
      createdAt: new Date(folder.createdAt),
      updatedAt: new Date(folder.updatedAt),
    }));
  } catch (error) {
    console.error('Error loading folders from storage:', error);
    return [];
  }
};

// Helper function to save folders to localStorage
const saveFoldersToStorage = (folders: Folder[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(folders));
  } catch (error) {
    console.error('Error saving folders to storage:', error);
  }
};

// Generate unique ID
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Default folder colors
const DEFAULT_COLORS = [
  '#3B82F6', // Blue
  '#EF4444', // Red
  '#10B981', // Green
  '#F59E0B', // Yellow
  '#8B5CF6', // Purple
  '#EC4899', // Pink
  '#06B6D4', // Cyan
  '#84CC16', // Lime
];

// POST - Create a new folder
export const createFolder = async (folderData: CreateFolderRequest): Promise<Folder> => {
  const folders = getFoldersFromStorage();
  
  const newFolder: Folder = {
    id: generateId(),
    name: folderData.name,
    color: folderData.color || DEFAULT_COLORS[folders.length % DEFAULT_COLORS.length],
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  folders.push(newFolder);
  saveFoldersToStorage(folders);
  
  return newFolder;
};

// GET - Get all folders
export const getFolders = async (): Promise<Folder[]> => {
  return getFoldersFromStorage();
};

// GET - Get folders with their todos
export const getFoldersWithTodos = async (): Promise<FolderWithTodos[]> => {
  const folders = getFoldersFromStorage();
  const todos = await getTodos();
  
  return folders.map(folder => {
    const folderTodos = todos.filter(todo => todo.folderId === folder.id);
    return {
      ...folder,
      todos: folderTodos,
      todoCount: folderTodos.length,
      completedCount: folderTodos.filter(todo => todo.completed).length,
    };
  });
};

// GET - Get a single folder by ID
export const getFolderById = async (id: string): Promise<Folder | null> => {
  const folders = getFoldersFromStorage();
  return folders.find(folder => folder.id === id) || null;
};

// PATCH - Update an existing folder
export const updateFolder = async (updateData: UpdateFolderRequest): Promise<Folder | null> => {
  const folders = getFoldersFromStorage();
  const folderIndex = folders.findIndex(folder => folder.id === updateData.id);
  
  if (folderIndex === -1) {
    return null;
  }
  
  const existingFolder = folders[folderIndex];
  const updatedFolder: Folder = {
    ...existingFolder,
    ...updateData,
    updatedAt: new Date(),
  };
  
  folders[folderIndex] = updatedFolder;
  saveFoldersToStorage(folders);
  
  return updatedFolder;
};

// DELETE - Delete a folder
export const deleteFolder = async (id: string): Promise<boolean> => {
  const folders = getFoldersFromStorage();
  const filteredFolders = folders.filter(folder => folder.id !== id);
  
  if (filteredFolders.length === folders.length) {
    return false; // Folder not found
  }
  
  saveFoldersToStorage(filteredFolders);
  return true;
};

// GET - Get folder statistics
export const getFolderStats = async (): Promise<{
  totalFolders: number;
  totalTodos: number;
  todosInFolders: number;
  todosWithoutFolders: number;
}> => {
  const folders = await getFoldersWithTodos();
  const allTodos = await getTodos();
  
  return {
    totalFolders: folders.length,
    totalTodos: allTodos.length,
    todosInFolders: folders.reduce((sum, folder) => sum + folder.todoCount, 0),
    todosWithoutFolders: allTodos.filter(todo => !todo.folderId).length,
  };
};
