import React, { useState, useEffect } from 'react';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import AuthForm from './components/AuthForm'; // New component for login/register
import { fetchTasks, createTask, updateTask, deleteTask, registerUser, loginUser, getProfile } from './api';

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);

  const loadTasks = async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const fetchedTasks = await fetchTasks(token);
      setTasks(fetchedTasks);
    } catch (err) {
      setError(err.message || 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  };

  const loadProfile = async () => {
    if (!token) return;
    try {
      const profile = await getProfile(token);
      setUser(profile);
    } catch (err) {
      console.error('Failed to load profile:', err);
      // If token is invalid, clear it
      logout();
    }
  };

  useEffect(() => {
    if (token) {
      loadProfile();
      loadTasks();
    } else {
      setTasks([]);
      setUser(null);
    }
  }, [token]);

  const handleAddTask = async (title) => {
    setLoading(true);
    setError(null);
    try {
      const newTask = await createTask(title, token);
      setTasks((prevTasks) => [...prevTasks, newTask]);
    } catch (err) {
      setError(err.message || 'Failed to add task.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTask = async (id, updates) => {
    setLoading(true);
    setError(null);
    try {
      const updatedTask = await updateTask(id, updates, token);
      setTasks((prevTasks) =>
        prevTasks.map((task) => (task.id === id ? updatedTask : task))
      );
    } catch (err) {
      setError(err.message || 'Failed to update task.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTask = async (id) => {
    setLoading(true);
    setError(null);
    try {
      await deleteTask(id, token);
      setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
    } catch (err) {
      setError(err.message || 'Failed to delete task.');
    } finally {
      setLoading(false);
    }
  };

  const handleAuth = async (email, password, isRegister) => {
    setLoading(true);
    setError(null);
    try {
      const data = isRegister ? await registerUser(email, password) : await loginUser(email, password);
      localStorage.setItem('token', data.token);
      setToken(data.token);
      setUser({ id: data.id, email: data.email });
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setTasks([]);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gray-100 py-10">
      <div className="container mx-auto px-4 max-w-2xl">
        <h1 className="text-4xl font-bold text-center text-gray-800 mb-8">My To-Do List</h1>

        {!token ? (
          <div className="bg-white p-6 rounded-lg shadow-md mb-8">
            <h2 className="text-2xl font-semibold text-gray-700 mb-4 text-center">Login or Register</h2>
            <AuthForm onAuth={handleAuth} loading={loading} error={error} />
          </div>
        ) : (
          <>
            <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-md mb-4">
              <p className="text-lg font-medium">Welcome, {user?.email || 'User'}!</p>
              <button
                onClick={logout}
                className="px-4 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2 transition-colors"
              >
                Logout
              </button>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md mb-8">
              <h2 className="text-2xl font-semibold text-gray-700 mb-4">Add New Task</h2>
              <TaskForm onAddTask={handleAddTask} />
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-2xl font-semibold text-gray-700 mb-4">Your Tasks</h2>
              {loading && <p className="text-center text-blue-600">Processing request...</p>}
              {error && <p className="text-center text-red-600 font-medium mb-4">{error}</p>}
              <TaskList
                tasks={tasks}
                onUpdateTask={handleUpdateTask}
                onDeleteTask={handleDeleteTask}
                loading={loading}
                error={error}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
