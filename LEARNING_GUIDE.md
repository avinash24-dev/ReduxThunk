# 🚀 Redux Thunk Learning Module - Complete Guide

A comprehensive, beginner-to-intermediate learning resource for understanding Redux Thunk and handling asynchronous actions in React applications.

## 📚 Table of Contents

1. [What is Redux?](#what-is-redux)
2. [What is Redux Thunk?](#what-is-redux-thunk)
3. [Why Redux Thunk?](#why-redux-thunk)
4. [Synchronous vs Asynchronous Actions](#synchronous-vs-asynchronous-actions)
5. [How Middleware Works](#how-middleware-works)
6. [Project Structure](#project-structure)
7. [Installation & Setup](#installation--setup)
8. [Core Concepts Explained](#core-concepts-explained)
9. [Code Walkthrough](#code-walkthrough)
10. [Best Practices](#best-practices)
11. [Advanced Patterns](#advanced-patterns)

---

## What is Redux?

Redux is a **predictable state management library** for JavaScript applications. It helps you:

- **Centralize state**: All app data lives in one place (store)
- **Make state changes predictable**: Changes only happen through actions and reducers
- **Enable time-travel debugging**: Rewind/replay state changes
- **Improve scalability**: Manage complex state in large apps

### Core Redux Concepts

```
User Action (click button)
    ↓
Dispatch Action (plain object)
    ↓
Reducer (pure function)
    ↓
Update State
    ↓
Component Re-renders
```

---

## What is Redux Thunk?

Redux Thunk is **middleware** that allows you to dispatch **functions** (thunks) instead of just plain action objects.

### Without Redux Thunk (Synchronous Only)

```javascript
// Only synchronous actions allowed
const action = {
  type: 'SET_USERNAME',
  payload: 'John'
};

dispatch(action); // ✅ Works
```

### With Redux Thunk (Asynchronous)

```javascript
// Now you can dispatch functions!
const fetchUser = () => (dispatch) => {
  dispatch({ type: 'LOADING' });
  
  fetch('/api/user')
    .then(res => res.json())
    .then(data => dispatch({ type: 'SET_USER', payload: data }))
    .catch(err => dispatch({ type: 'ERROR', payload: err }));
};

dispatch(fetchUser()); // ✅ Works with Redux Thunk!
```

---

## Why Redux Thunk?

### Problems It Solves

| Problem | Solution |
|---------|----------|
| Can't make API calls in action creators | Redux Thunk lets you dispatch functions |
| Hard to handle loading/error states | Thunks can dispatch multiple actions |
| No way to access current state in actions | Thunks receive `getState` as argument |

### Real-World Example

```javascript
// ❌ Without Redux Thunk - This breaks Redux!
export const fetchUsers = () => ({
  type: 'FETCH_USERS',
  payload: fetch('/api/users') // ❌ Can't put promise in action!
});

// ✅ With Redux Thunk - This works!
export const fetchUsers = () => async (dispatch, getState) => {
  dispatch({ type: 'FETCH_USERS_REQUEST' });
  
  try {
    const response = await fetch('/api/users');
    const data = await response.json();
    dispatch({ type: 'FETCH_USERS_SUCCESS', payload: data });
  } catch (error) {
    dispatch({ type: 'FETCH_USERS_FAILURE', payload: error.message });
  }
};
```

---

## Synchronous vs Asynchronous Actions

### Synchronous Actions

- Completed immediately
- No external dependencies
- Example: Toggle a boolean, add item to list

```javascript
// Action Creator
const toggleTheme = () => ({
  type: 'TOGGLE_THEME'
});

// Reducer
case 'TOGGLE_THEME':
  return {
    ...state,
    isDarkMode: !state.isDarkMode
  };

// Component
<button onClick={() => dispatch(toggleTheme())}>
  Toggle Theme
</button>
```

### Asynchronous Actions

- Takes time to complete
- Depends on external data (API, database, timers)
- Example: Fetch data, upload file, authenticate user

```javascript
// Thunk Action Creator (requires Redux Thunk)
export const fetchPosts = () => async (dispatch) => {
  dispatch({ type: 'FETCH_POSTS_REQUEST' });
  
  try {
    const response = await fetch('/api/posts');
    const data = await response.json();
    dispatch({ type: 'FETCH_POSTS_SUCCESS', payload: data });
  } catch (error) {
    dispatch({ type: 'FETCH_POSTS_FAILURE', payload: error });
  }
};

// Component
<button onClick={() => dispatch(fetchPosts())}>
  Load Posts
</button>
```

---

## How Middleware Works

Middleware is a **function that intercepts actions** before they reach the reducer.

### Middleware Flow

```
dispatch(action)
    ↓
Middleware 1 (intercept)
    ↓
Middleware 2 (intercept)
    ↓
Reducer
    ↓
State updates
```

### Redux Thunk Middleware Logic

```javascript
// Simplified Redux Thunk implementation
function thunkMiddleware(store) {
  return (next) => (action) => {
    if (typeof action === 'function') {
      // If it's a function, call it with dispatch and getState
      return action(store.dispatch, store.getState);
    }
    // If it's a regular action, pass it to the next middleware
    return next(action);
  };
}

// Store setup
const store = createStore(
  reducer,
  applyMiddleware(thunkMiddleware)
);

// Usage
dispatch(thunk) // Intercepted by middleware
dispatch(action) // Passed directly to reducer
```

---

## Project Structure

```
redux-thunk-learning/
├── src/
│   ├── redux/
│   │   ├── constants.js       # Action type constants
│   │   ├── reducers.js        # Pure reducer functions
│   │   ├── actions.js         # Action creators & thunks
│   │   └── store.js           # Redux store setup with middleware
│   ├── components/
│   │   ├── UsersList.jsx      # Container component (uses Redux)
│   │   ├── UserCard.jsx       # Presentational component
│   │   ├── UsersList.css
│   │   └── UserCard.css
│   ├── App.jsx                # Main app component
│   ├── App.css
│   ├── main.jsx               # Entry point
│   └── index.css              # Global styles
├── index.html                 # HTML template
├── vite.config.js             # Vite config
├── package.json               # Dependencies
└── README.md                  # This file
```

---

## Installation & Setup

### Step 1: Create Project

```bash
# Using Vite
npm create vite@latest redux-thunk-learning -- --template react
cd redux-thunk-learning
```

### Step 2: Install Dependencies

```bash
npm install redux react-redux redux-thunk
```

### Step 3: Folder Structure

```bash
mkdir -p src/redux
mkdir -p src/components
```

### Step 4: Create Files

Follow the file structure above, creating each file as shown in this module.

### Step 5: Run Development Server

```bash
npm run dev
```

The app will open at `http://localhost:5173`

---

## Core Concepts Explained

### 1. Actions

An action is a **plain JavaScript object** describing what happened.

```javascript
// Synchronous action
{
  type: 'SET_USERNAME',
  payload: 'John Doe'
}

// Action creator (function that returns action)
const setUsername = (name) => ({
  type: 'SET_USERNAME',
  payload: name
});

dispatch(setUsername('Jane'));
```

### 2. Reducers

A reducer is a **pure function** that takes current state and an action, returning new state.

```javascript
function usersReducer(state = initialState, action) {
  switch (action.type) {
    case 'FETCH_USERS_SUCCESS':
      return {
        ...state,
        users: action.payload,
        loading: false
      };
    default:
      return state;
  }
}

// Pure function rules:
// ✅ Don't mutate input arguments
// ✅ Don't call APIs or access DOM
// ✅ Return new object, not modified state
// ❌ Don't use Math.random() or timestamps (non-deterministic)
```

### 3. Store

The store is the **central state container**.

```javascript
import { createStore, applyMiddleware } from 'redux';
import thunk from 'redux-thunk';

const store = createStore(
  rootReducer,
  applyMiddleware(thunk) // Apply Redux Thunk middleware!
);

// Store methods
store.dispatch(action);      // Send action
store.getState();             // Get current state
store.subscribe(listener);    // React when state changes
```

### 4. Redux Thunks

A thunk is a **function that returns a function**.

```javascript
// Regular action creator (returns object)
const simpleAction = () => ({
  type: 'SIMPLE'
});

// Thunk action creator (returns function)
const thunkAction = () => (dispatch, getState) => {
  // This function is called by Redux Thunk middleware
  
  // Get current state
  const state = getState();
  
  // Dispatch multiple actions
  dispatch({ type: 'START' });
  
  // Perform async work
  setTimeout(() => {
    dispatch({ type: 'COMPLETE' });
  }, 1000);
};
```

### 5. React Redux Hooks

Connect your components to Redux using hooks.

```javascript
import { useDispatch, useSelector } from 'react-redux';

function MyComponent() {
  // Get dispatch function
  const dispatch = useDispatch();
  
  // Select data from store
  const users = useSelector(state => state.users.data);
  const loading = useSelector(state => state.users.loading);
  
  // Use in component
  return (
    <div>
      {loading ? <div>Loading...</div> : <UserList users={users} />}
      <button onClick={() => dispatch(fetchUsers())}>
        Load Users
      </button>
    </div>
  );
}
```

---

## Code Walkthrough

### File: `constants.js`

Defines all action types as constants (prevents typos).

```javascript
export const FETCH_USERS_REQUEST = 'FETCH_USERS_REQUEST';
export const FETCH_USERS_SUCCESS = 'FETCH_USERS_SUCCESS';
export const FETCH_USERS_FAILURE = 'FETCH_USERS_FAILURE';
```

**Why constants?**
- Reusability: Use in actions, reducers, and tests
- Typo prevention: IDE autocomplete catches errors
- Refactoring: Find/replace all occurrences easily

### File: `reducers.js`

Pure functions that handle state updates.

```javascript
const initialState = {
  loading: false,
  users: [],
  error: null
};

export const usersReducer = (state = initialState, action) => {
  switch (action.type) {
    // Loading state
    case FETCH_USERS_REQUEST:
      return { ...state, loading: true, error: null };
    
    // Success state
    case FETCH_USERS_SUCCESS:
      return { ...state, loading: false, users: action.payload };
    
    // Error state
    case FETCH_USERS_FAILURE:
      return { ...state, loading: false, error: action.payload };
    
    default:
      return state;
  }
};
```

**Key point:** Always return a new object (immutability).

### File: `actions.js`

Action creators and Redux Thunks.

```javascript
// Simple action creator
const fetchUsersRequest = () => ({
  type: FETCH_USERS_REQUEST
});

// Thunk action creator - THE MAGIC! ✨
export const fetchUsers = () => async (dispatch, getState) => {
  // 1. Signal that loading started
  dispatch(fetchUsersRequest());
  
  try {
    // 2. Make API call
    const response = await fetch('https://api.example.com/users');
    const data = await response.json();
    
    // 3. Signal success and pass data
    dispatch(fetchUsersSuccess(data));
  } catch (error) {
    // 4. Signal error
    dispatch(fetchUsersFailure(error.message));
  }
};
```

**Execution flow:**
1. User clicks "Load Users"
2. Component calls `dispatch(fetchUsers())`
3. Redux Thunk middleware intercepts the function
4. Middleware calls function with `dispatch` and `getState`
5. Function executes: dispatch request → API call → dispatch result
6. Reducer updates state → Component re-renders

### File: `store.js`

Central Redux store configuration.

```javascript
import { createStore, applyMiddleware, combineReducers } from 'redux';
import thunk from 'redux-thunk';

// Combine all reducers
const rootReducer = combineReducers({
  users: usersReducer,
  // posts: postsReducer,
  // comments: commentsReducer
});

// Create store with Redux Thunk middleware
const store = createStore(
  rootReducer,
  applyMiddleware(thunk)
);

export default store;
```

**Why middleware?** Without it, Redux has no way to handle functions as actions!

### File: `UsersList.jsx`

React component using Redux hooks.

```javascript
import { useDispatch, useSelector } from 'react-redux';
import { fetchUsers } from '../redux/actions';

function UsersList() {
  // ✅ Hook 1: Get dispatch function
  const dispatch = useDispatch();
  
  // ✅ Hook 2: Select state from Redux store
  const loading = useSelector(state => state.users.loading);
  const users = useSelector(state => state.users.users);
  const error = useSelector(state => state.users.error);
  
  // Fetch data on component mount
  useEffect(() => {
    dispatch(fetchUsers()); // Dispatch thunk!
  }, [dispatch]);
  
  // Render based on state
  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (users.length === 0) return <div>No users</div>;
  
  return (
    <div>
      {users.map(user => (
        <UserCard key={user.id} user={user} />
      ))}
    </div>
  );
}
```

---

## Best Practices

### 1. **Immutability**

Always create new objects/arrays, never mutate state.

```javascript
// ❌ BAD
case 'ADD_USER':
  state.users.push(action.payload); // Mutating!
  return state;

// ✅ GOOD
case 'ADD_USER':
  return {
    ...state,
    users: [...state.users, action.payload]
  };
```

### 2. **Constants for Action Types**

Use constants, not strings scattered around.

```javascript
// ❌ BAD
dispatch({ type: 'FETCH_USERS' }); // Easy to mistype
dispatch({ type: 'FETCH_USER' });  // Oops! Different action

// ✅ GOOD
dispatch({ type: FETCH_USERS }); // IDE catches typos
```

### 3. **Handle All States**

Always handle loading, success, and error states.

```javascript
const state = {
  loading: false,  // Required!
  data: [],
  error: null      // Required!
};
```

### 4. **Pure Reducers**

Reducers should be pure functions.

```javascript
// ❌ BAD - Side effect (API call)
case 'FETCH':
  fetch('/api/data').then(...); // Don't do this!
  return state;

// ✅ GOOD - Pure function
case 'SET_DATA':
  return { ...state, data: action.payload };
```

### 5. **Dispatch in Effects**

Use `useEffect` to dispatch thunks, not event handlers (usually).

```javascript
// ✅ GOOD
useEffect(() => {
  dispatch(fetchUsers());
}, []);

// Can also dispatch from handlers
<button onClick={() => dispatch(fetchUsers())}>Refresh</button>
```

### 6. **Separate Container & Presentational Components**

- **Container components**: Connected to Redux, handle logic
- **Presentational components**: Receive props, display UI

```javascript
// ✅ Container (connected to Redux)
function UsersList() {
  const users = useSelector(state => state.users);
  return <UserListView users={users} />;
}

// ✅ Presentational (dumb, reusable)
function UserListView({ users }) {
  return <div>{users.map(u => ...)}</div>;
}
```

---

## Advanced Patterns

### 1. Conditional Dispatching with `getState`

```javascript
export const fetchUsersIfNeeded = () => (dispatch, getState) => {
  const state = getState();
  
  // Don't fetch if already loaded
  if (state.users.users.length > 0) {
    return;
  }
  
  dispatch(fetchUsers());
};
```

### 2. Retry Logic with Exponential Backoff

```javascript
export const fetchUsersWithRetry = (maxRetries = 3) => async (dispatch) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      dispatch(fetchUsersRequest());
      const response = await fetch('https://api.example.com/users');
      const data = await response.json();
      dispatch(fetchUsersSuccess(data));
      return; // Success!
    } catch (error) {
      if (attempt === maxRetries) {
        dispatch(fetchUsersFailure(error.message));
        return;
      }
      
      // Wait before retry (exponential backoff)
      await new Promise(resolve => 
        setTimeout(resolve, Math.pow(2, attempt) * 1000)
      );
    }
  }
};
```

### 3. Chaining Multiple Thunks

```javascript
export const fetchUserAndPosts = (userId) => async (dispatch) => {
  // First, fetch user
  await dispatch(fetchUser(userId));
  
  // Then, fetch their posts
  await dispatch(fetchUserPosts(userId));
};
```

### 4. Dependent Thunks

```javascript
export const refreshProfile = () => (dispatch, getState) => {
  const state = getState();
  const userId = state.auth.userId; // Use current state
  
  dispatch(fetchUser(userId));
};
```

### 5. Handling Cancellation

```javascript
export const fetchUsersWithCancel = () => (dispatch) => {
  const controller = new AbortController();
  
  fetch('https://api.example.com/users', {
    signal: controller.signal
  })
    .then(res => res.json())
    .then(data => dispatch(fetchUsersSuccess(data)))
    .catch(err => {
      if (err.name !== 'AbortError') {
        dispatch(fetchUsersFailure(err.message));
      }
    });
  
  // Return cancel function
  return () => controller.abort();
};
```

---

## Common Mistakes to Avoid

### ❌ Mutating State in Reducers

```javascript
// BAD
case 'ADD_USER':
  state.users.push(action.payload);
  return state;
```

### ❌ Async Logic in Reducers

```javascript
// BAD
case 'FETCH_USERS':
  const users = await fetch('/api/users'); // Can't use await!
  return { ...state, users };
```

### ❌ Dispatching in Render

```javascript
// BAD
function Component() {
  dispatch(fetchUsers()); // Causes infinite loop!
  return <div>...</div>;
}
```

### ❌ Not Handling Errors

```javascript
// BAD - No error handling
const fetchUsers = () => async (dispatch) => {
  const data = await fetch('/api/users').then(r => r.json());
  dispatch({ type: 'SUCCESS', payload: data }); // What if it fails?
};
```

---

## Testing Redux Thunks

```javascript
// actions.test.js
import configureMockStore from 'redux-mock-store';
import thunk from 'redux-thunk';

const middlewares = [thunk];
const mockStore = configureMockStore(middlewares);

test('fetchUsers dispatches correct actions', async () => {
  const store = mockStore({});
  
  await store.dispatch(fetchUsers());
  const actions = store.getActions();
  
  expect(actions[0]).toEqual({ type: FETCH_USERS_REQUEST });
  expect(actions[1]).toEqual({ 
    type: FETCH_USERS_SUCCESS, 
    payload: expect.any(Array) 
  });
});
```

---

## Resources

- [Redux Official Docs](https://redux.js.org/)
- [Redux Thunk Package](https://github.com/reduxjs/redux-thunk)
- [React Redux Hooks](https://react-redux.js.org/api/hooks)
- [Redux DevTools](https://github.com/reduxjs/redux-devtools)

---

## Next Steps

1. **Run the app**: `npm run dev`
2. **Explore the code**: Read through each file with comments
3. **Experiment**: Try modifying action creators, adding new reducers
4. **Build a feature**: Create your own thunk for a different API
5. **Learn alternatives**: Check out Redux Toolkit, Zustand, or Context API

---

## Key Takeaways

- **Redux Thunk** allows dispatching functions as actions
- **Middleware** intercepts and processes actions before reducers
- **Thunks receive** `dispatch` and `getState` as parameters
- **Handle three states**: loading, success, error
- **Keep reducers pure**: No side effects, no async logic
- **Use hooks**: `useDispatch` and `useSelector` in components
- **Test your thunks**: Use mock stores for testing

Happy learning! 🎉
