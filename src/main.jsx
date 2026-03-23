import { StrictMode } from 'react';
import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import store from './redux/store';
import App from './App';
import './index.css';

/**
 * Entry point of the Redux Thunk learning application
 * 
 * Key Concepts:
 * - Provider: Wraps the entire app to provide Redux store to all components
 * - store: The centralized Redux store created with Redux Thunk middleware
 */
ReactDOM.createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>
);
