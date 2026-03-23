import {
  FETCH_USERS_REQUEST,
  FETCH_USERS_SUCCESS,
  FETCH_USERS_FAILURE,
  RESET_USERS,
} from './constants';

/**
 * ============================================
 * REDUX THUNK: THE GAME CHANGER
 * ============================================
 * 
 * Redux Thunk is a middleware that allows action creators to return
 * a FUNCTION instead of a plain action object.
 * 
 * WITHOUT Redux Thunk (Synchronous):
 * export const addUser = (user) => ({
 *   type: 'ADD_USER',
 *   payload: user,
 * });
 * 
 * WITH Redux Thunk (Asynchronous):
 * export const fetchUsers = () => (dispatch) => {
 *   // Now we can perform async operations!
 *   fetch('/api/users')
 *     .then(response => response.json())
 *     .then(data => dispatch(actionCreator(data)))
 *     .catch(error => dispatch(errorActionCreator(error)));
 * };
 * 
 * Key Points:
 * - Thunk function receives dispatch and getState as arguments
 * - It can dispatch multiple actions
 * - It can perform async operations (API calls, timers, etc.)
 * - It can access other thunks
 */

// ============================================
// SYNCHRONOUS ACTION CREATORS
// ============================================

/**
 * Action creator for fetch request initiation
 * Dispatched at the start of async operation
 */
const fetchUsersRequest = () => ({
  type: FETCH_USERS_REQUEST,
});

/**
 * Action creator for fetch success
 * Dispatched when data is successfully retrieved
 */
const fetchUsersSuccess = (users) => ({
  type: FETCH_USERS_SUCCESS,
  payload: users,
});

/**
 * Action creator for fetch failure
 * Dispatched when an error occurs
 */
const fetchUsersFailure = (error) => ({
  type: FETCH_USERS_FAILURE,
  payload: error,
});

/**
 * Action creator to reset state
 */
export const resetUsers = () => ({
  type: RESET_USERS,
});

// ============================================
// ASYNCHRONOUS ACTION CREATORS (THUNKS)
// ============================================

/**
 * Redux Thunk Action Creator: Fetch Users
 * 
 * This is the heart of Redux Thunk!
 * Instead of returning a plain object, we return a FUNCTION.
 * Redux Thunk middleware will call this function with dispatch and getState.
 * 
 * Process Flow:
 * 1. Dispatch FETCH_USERS_REQUEST (UI shows loading)
 * 2. Make API call to JSONPlaceholder
 * 3. If success: Dispatch FETCH_USERS_SUCCESS with data
 * 4. If error: Dispatch FETCH_USERS_FAILURE with error message
 * 
 * @returns {Function} Thunk function that receives dispatch and getState
 */
export const fetchUsers = () => async (dispatch, getState) => {
  // Step 1: Dispatch request action to indicate loading state
  dispatch(fetchUsersRequest());

  try {
    // Step 2: Make the API call
    // Using JSONPlaceholder - a fake REST API for testing
    const response = await fetch('https://jsonplaceholder.typicode.com/users');
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    // Step 3: Parse the response
    const data = await response.json();

    // Step 4: Dispatch success action with the data
    // Access current state to demonstrate getState usage
    const currentState = getState();
    console.log('Current state before success:', currentState);

    dispatch(fetchUsersSuccess(data));
  } catch (error) {
    // Step 5: If any error occurs, dispatch failure action
    dispatch(fetchUsersFailure(error.message));
  }
};

/**
 * Advanced Thunk with Retry Logic
 * 
 * This example shows how to add retry functionality to handle
 * temporary network failures.
 * 
 * @param {number} maxRetries - Maximum number of retry attempts
 * @returns {Function} Thunk function
 */
export const fetchUsersWithRetry = (maxRetries = 3) => async (dispatch) => {
  let lastError;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      dispatch(fetchUsersRequest());

      const response = await fetch('https://jsonplaceholder.typicode.com/users');
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      dispatch(fetchUsersSuccess(data));
      return; // Success, exit the retry loop
    } catch (error) {
      lastError = error;
      console.warn(`Attempt ${attempt} failed:`, error.message);
      
      // Wait before retrying (exponential backoff)
      if (attempt < maxRetries) {
        await new Promise(resolve => 
          setTimeout(resolve, Math.pow(2, attempt - 1) * 1000)
        );
      }
    }
  }

  // All retries failed
  dispatch(fetchUsersFailure(lastError.message));
};

/**
 * Conditional Thunk: Fetch Only If Not Already Loaded
 * 
 * This demonstrates how to use getState to access current state
 * and conditionally perform actions.
 * 
 * @returns {Function} Thunk function
 */
export const fetchUsersIfNeeded = () => (dispatch, getState) => {
  const state = getState();
  
  // If users are already loaded and no error, skip fetching
  if (state.users.users.length > 0 && !state.users.error) {
    console.log('Users already loaded, skipping fetch');
    return;
  }

  // Otherwise, fetch users
  dispatch(fetchUsers());
};
