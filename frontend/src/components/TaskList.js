import React, { useState, useEffect } from 'react';
import { taskAPI } from '../services/api';
import TaskForm from './TaskForm';
import TaskItem from './TaskItem';
import './TaskList.css';

const TaskList = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    fetchTasks();
  }, [filter]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const filterValue = filter === 'ALL' ? null : filter;
      const data = await taskAPI.getAllTasks(filterValue);
      // Normalize API response: some backends return { tasks: [...] } or other envelopes
      const normalized = Array.isArray(data) ? data : (data && Array.isArray(data.tasks) ? data.tasks : []);
      setTasks(normalized);
    } catch (error) {
      setError(error.message || 'Failed to fetch tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleTaskCreated = (newTask) => {
    setTasks(prev => Array.isArray(prev) ? [newTask, ...prev] : [newTask]);
    setShowForm(false);
  };

  const handleTaskUpdated = (updatedTask) => {
    setTasks(prev => Array.isArray(prev) ? prev.map(task => 
      task.id === updatedTask.id ? updatedTask : task
    ) : [updatedTask]);
    setEditingTask(null);
  };

  const handleTaskDeleted = (taskId) => {
    setTasks(prev => Array.isArray(prev) ? prev.filter(task => task.id !== taskId) : []);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleCancelEdit = () => {
    setEditingTask(null);
    setShowForm(false);
  };

  if (loading) {
    return <div className="loading">Loading tasks...</div>;
  }

  return (
    <div className="task-list-container">
      <div className="task-header">
        <h1>My Tasks</h1>
        <button 
          className="add-task-button"
          onClick={() => setShowForm(true)}
          disabled={showForm}
        >
          Add New Task
        </button>
      </div>

      <div className="task-filters">
        <button 
          className={filter === 'ALL' ? 'active' : ''}
          onClick={() => setFilter('ALL')}
        >
          All
        </button>
        <button 
          className={filter === 'TODO' ? 'active' : ''}
          onClick={() => setFilter('TODO')}
        >
          To Do
        </button>
        <button 
          className={filter === 'IN_PROGRESS' ? 'active' : ''}
          onClick={() => setFilter('IN_PROGRESS')}
        >
          In Progress
        </button>
        <button 
          className={filter === 'DONE' ? 'active' : ''}
          onClick={() => setFilter('DONE')}
        >
          Done
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {showForm && (
        <TaskForm
          task={editingTask}
          onTaskCreated={handleTaskCreated}
          onTaskUpdated={handleTaskUpdated}
          onCancel={handleCancelEdit}
        />
      )}

      <div className="tasks-grid">
        {(() => {
          const tasksArray = Array.isArray(tasks) ? tasks : [];
          if (tasksArray.length === 0) {
            return (
              <div className="no-tasks">
                <p>No tasks found. Create your first task to get started!</p>
              </div>
            );
          }

          return tasksArray.map(task => (
            <TaskItem
              key={task.id}
              task={task}
              onEdit={handleEditTask}
              onDelete={handleTaskDeleted}
              onUpdate={handleTaskUpdated}
            />
          ));
        })()}
      </div>
    </div>
  );
};

export default TaskList;