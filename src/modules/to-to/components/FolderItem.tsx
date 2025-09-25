import React, { useState } from "react";
import { FolderWithTodos } from "../../../types/todo";

interface FolderItemProps {
  folder: FolderWithTodos;
  isSelected: boolean;
  onSelect: (folderId: string | null) => void;
  onEdit: (folder: FolderWithTodos) => void;
  onDelete: (folderId: string) => void;
  onDropTodo?: (todoId: string, folderId: string) => void;
}

const FolderItem: React.FC<FolderItemProps> = ({
  folder,
  isSelected,
  onSelect,
  onEdit,
  onDelete,
  onDropTodo,
}) => {
  const [showActions, setShowActions] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleClick = () => {
    onSelect(folder.id);
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(folder);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(folder.id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const todoId = e.dataTransfer.getData('text/plain');
    if (todoId && onDropTodo) {
      onDropTodo(todoId, folder.id);
    }
  };

  const completionPercentage = folder.todoCount > 0 
    ? Math.round((folder.completedCount / folder.todoCount) * 100) 
    : 0;

  return (
    <div
      className={`group relative rounded-lg p-3 transition-all duration-200 cursor-pointer ${
        isSelected 
          ? "bg-white/20 border-2 border-white/40" 
          : "bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20"
      } ${isDragOver ? "bg-white/15 border-white/30 scale-105" : ""}`}
      onClick={handleClick}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="flex items-start gap-3">
        {/* Folder Icon with Color */}
        <div 
          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: folder.color + '20', border: `2px solid ${folder.color}` }}
        >
          <svg
            className="w-4 h-4"
            style={{ color: folder.color }}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
          </svg>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Folder Name */}
          <h3 className="text-sm font-medium text-white/90 leading-tight">
            {folder.name}
          </h3>

          {/* Stats */}
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xs text-white/60">
              {folder.todoCount} tasks
            </span>
            {folder.todoCount > 0 && (
              <>
                <span className="text-xs text-white/40">•</span>
                <span className="text-xs text-white/60">
                  {folder.completedCount} completed
                </span>
                <span className="text-xs text-white/40">•</span>
                <span className="text-xs text-white/60">
                  {completionPercentage}%
                </span>
              </>
            )}
          </div>

          {/* Progress Bar */}
          {folder.todoCount > 0 && (
            <div className="mt-2 w-full bg-white/10 rounded-full h-1">
              <div
                className="h-1 rounded-full transition-all duration-300"
                style={{
                  width: `${completionPercentage}%`,
                  backgroundColor: folder.color,
                }}
              />
            </div>
          )}
        </div>

        {/* Actions */}
        {showActions && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleEdit}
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
              onClick={handleDelete}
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
    </div>
  );
};

export default FolderItem;
