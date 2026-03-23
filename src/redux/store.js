import { createStore, applyMiddleware, combineReducers } from 'redux';
import thunk from 'redux-thunk';
import usersReducer from './reducers';

/**
 * ============================================
 * REDUX STORE: HOW MIDDLEWARE WORKS
 * ============================================
 * 
 * Middleware in Redux:
 * - Sits between dispatch and reducer
 * - Intercepts actions before they reach the reducer
 * - Can modify, delay, or prevent actions
 * - Can dispatch new actions
 * 
 * Flow WITHOUT middleware:
 * dispatch(action) → reducer → state update
 * 
 * Flow WITH middleware (like Redux Thunk):
 * dispatch(action) → middleware → reducer → state update
 * 
 * Redux Thunk specifically:
 * - Checks if action is a function
 * - If function: Calls it with dispatch and getState
 * - If not a function: Passes it to reducer as normal
 */

// Combine multiple reducers into a single root reducer
const rootReducer = combineReducers({
  users: usersReducer,
  // We can add more reducers here (e.g., posts, comments)
  // posts: postsReducer,
  // comments: commentsReducer,
});

/**
 * Create Redux store with Redux Thunk middleware
 * 
 * Step 1: Import thunk from 'redux-thunk'
 * Step 2: Apply it using applyMiddleware()
 * Step 3: Pass rootReducer and middleware to createStore
 * 
 * IMPORTANT: Redux Thunk must be applied during store creation!
 * Without it, you cannot dispatch functions as actions.
 */
const store = createStore(
  rootReducer,
  applyMiddleware(thunk)
);

/**
 * Optional: Redux DevTools Integration
 * 
 * To enable Redux DevTools (browser extension):
 * 
 * const store = createStore(
 *   rootReducer,
 *   window.__REDUX_DEVTOOLS_EXTENSION__ && window.__REDUX_DEVTOOLS_EXTENSION__()
 *     ? compose(applyMiddleware(thunk), window.__REDUX_DEVTOOLS_EXTENSION__())
 *     : applyMiddleware(thunk)
 * );
 * 
 * Or, with multiple middleware:
 * 
 * import { compose } from 'redux';
 * 
 * const composeEnhancers = 
 *   typeof window === 'object' && window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__
 *     ? window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__
 *     : compose;
 * 
 * const store = createStore(
 *   rootReducer,
 *   composeEnhancers(applyMiddleware(thunk))
 * );
 */

export default store;
