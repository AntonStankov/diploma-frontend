import React, { useState } from 'react';
import { taskAPI } from '../services/api';
import './TaskItem.css';

const TaskItem = ({ task, onEdit, onDelete, onUpdate }) => {
  const [loading, setLoading] = useState(false);

  const getStatusColor = (status) => {
    switch (status) {
      case 'TODO': return '#ff6b6b';
      case 'IN_PROGRESS': return '#4ecdc4';
      case 'DONE': return '#45b7d1';
      default: return '#95a5a6';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'TODO': return 'To Do';
      case 'IN_PROGRESS': return 'In Progress';
      case 'DONE': return 'Done';
      default: return status;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return null;
    return new Date(dateString).toLocaleDateString();
  };

  const handleStatusChange = async (newStatus) => {
    if (newStatus === task.status) return;
    
    setLoading(true);
    try {
      const updatedTask = await taskAPI.updateTask(task.id, {
        ...task,
        status: newStatus
      });
      onUpdate(updatedTask);
    } catch (error) {
      console.error('Failed to update task status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    setLoading(true);
    try {
      await taskAPI.deleteTask(task.id);
      onDelete(task.id);
    } catch (error) {
      console.error('Failed to delete task:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="task-item">
      <div className="task-header">
        <h3 className="task-title">{task.title}</h3>
        <div className="task-actions">
          <button 
            className="edit-button" 
            onClick={() => onEdit(task)}
            disabled={loading}
          >
            ✏️
          </button>
          <button 
            className="delete-button" 
            onClick={handleDelete}
            disabled={loading}
          >
            🗑️
          </button>
        </div>
      </div>

      {task.description && (
        <p className="task-description">{task.description}</p>
      )}

      <div className="task-meta">
        <div className="task-status">
          <select
            value={task.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            disabled={loading}
            style={{ 
              backgroundColor: getStatusColor(task.status),
              color: 'white'
            }}
          >
            <option value="TODO">To Do</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="DONE">Done</option>
          </select>
        </div>

        {task.dueDate && (
          <div className="task-due-date">
            <span>Due: {formatDate(task.dueDate)}</span>
          </div>
        )}
      </div>

      <div className="task-dates">
        {task.createdAt && (
          <small>Created: {formatDate(task.createdAt)}</small>
        )}
        {task.updatedAt && task.updatedAt !== task.createdAt && (
          <small>Updated: {formatDate(task.updatedAt)}</small>
        )}
      </div>

      {loading && <div className="task-loading">Updating...</div>}
    </div>
  );
};

export default TaskItem;