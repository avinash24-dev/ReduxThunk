import React from 'react';
import UsersList from './components/UsersList';
import './App.css';

/**
 * Main App Component
 * 
 * This component demonstrates how a React app integrates with Redux Thunk.
 * It serves as a simple wrapper for the main functionality.
 */
function App() {
  return (
    <div className="app-container">
      <header className="app-header">
        <h1>🚀 Redux Thunk Learning Module</h1>
        <p>A beginner-to-intermediate guide to handling async actions in Redux</p>
      </header>
      
      <main className="app-main">
        <UsersList />
      </main>

      <footer className="app-footer">
        <p>
          Data fetched from{' '}
          <a href="https://jsonplaceholder.typicode.com/" target="_blank" rel="noopener noreferrer">
            JSONPlaceholder API
          </a>
        </p>
      </footer>
    </div>
  );
}

export default App;
