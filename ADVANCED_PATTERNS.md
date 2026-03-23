/**
 * REDUX THUNK - ADVANCED EXAMPLES & PATTERNS
 * 
 * This file demonstrates advanced Redux Thunk patterns for real-world scenarios.
 * Copy and adapt these patterns to your own projects!
 */

import { createStore, applyMiddleware } from 'redux';
import thunk from 'redux-thunk';

// ============================================
// PATTERN 1: BASIC API CALL WITH ERROR HANDLING
// ============================================

/**
 * The most common pattern: fetch data from API with three states
 */
export const basicFetchPattern = () => async (dispatch) => {
  // 1. Signal loading
  dispatch({ type: 'FETCH_START' });
  
  try {
    // 2. Make API call
    const response = await fetch('https://api.example.com/data');
    
    // 3. Check for HTTP errors
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    // 4. Parse JSON
    const data = await response.json();
    
    // 5. Dispatch success
    dispatch({ 
      type: 'FETCH_SUCCESS', 
      payload: data 
    });
  } catch (error) {
    // 6. Dispatch error with message
    dispatch({ 
      type: 'FETCH_ERROR', 
      payload: error.message 
    });
  }
};

// ============================================
// PATTERN 2: RETRY WITH EXPONENTIAL BACKOFF
// ============================================

/**
 * Retry failed API calls with increasing wait times
 * Useful for handling temporary network failures
 * 
 * Example: First retry after 1s, second after 2s, third after 4s, etc.
 */
export const retryWithBackoffPattern = (
  apiCall,
  maxRetries = 3,
  baseDelay = 1000
) => async (dispatch) => {
  let lastError;
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      dispatch({ type: 'FETCH_START' });
      
      const data = await apiCall();
      
      dispatch({ type: 'FETCH_SUCCESS', payload: data });
      return; // Success - exit loop
    } catch (error) {
      lastError = error;
      console.warn(`Attempt ${attempt + 1} failed:`, error.message);
      
      // If this was the last attempt, don't wait
      if (attempt === maxRetries - 1) {
        break;
      }
      
      // Calculate wait time: baseDelay * 2^attempt
      const waitTime = baseDelay * Math.pow(2, attempt);
      
      console.log(`Retrying in ${waitTime}ms...`);
      
      // Wait before next attempt
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
  }
  
  // All retries exhausted
  dispatch({ 
    type: 'FETCH_ERROR', 
    payload: lastError.message 
  });
};

// ============================================
// PATTERN 3: CONDITIONAL FETCHING WITH getState
// ============================================

/**
 * Only fetch data if:
 * - Not already loading
 * - Not already cached
 * - No recent error
 * 
 * Prevents unnecessary API calls
 */
export const conditionalFetchPattern = () => (dispatch, getState) => {
  const state = getState();
  const { data, loading, error, lastFetched } = state.users;
  
  // Already loading
  if (loading) {
    console.log('Already loading...');
    return;
  }
  
  // Data already cached and fresh (less than 5 minutes)
  if (data.length > 0 && Date.now() - lastFetched < 5 * 60 * 1000) {
    console.log('Data cached and fresh, skipping fetch');
    return;
  }
  
  // Recent error, don't retry immediately
  if (error && Date.now() - lastFetched < 30 * 1000) {
    console.log('Recent error, waiting before retry');
    return;
  }
  
  // Conditions met, fetch data
  dispatch(basicFetchPattern());
};

// ============================================
// PATTERN 4: CHAINING MULTIPLE ASYNC OPERATIONS
// ============================================

/**
 * Execute async operations in sequence, using results from previous ones
 * 
 * Example: Fetch user → Fetch user's posts → Fetch post's comments
 */
export const chainingOperationsPattern = (userId) => async (dispatch) => {
  try {
    // Step 1: Fetch user
    dispatch({ type: 'FETCH_USER_START' });
    const userResponse = await fetch(`https://api.example.com/users/${userId}`);
    const user = await userResponse.json();
    dispatch({ type: 'FETCH_USER_SUCCESS', payload: user });
    
    // Step 2: Fetch user's posts (using userId from step 1)
    dispatch({ type: 'FETCH_POSTS_START' });
    const postsResponse = await fetch(`https://api.example.com/users/${user.id}/posts`);
    const posts = await postsResponse.json();
    dispatch({ type: 'FETCH_POSTS_SUCCESS', payload: posts });
    
    // Step 3: Fetch first post's comments
    if (posts.length > 0) {
      dispatch({ type: 'FETCH_COMMENTS_START' });
      const commentsResponse = await fetch(
        `https://api.example.com/posts/${posts[0].id}/comments`
      );
      const comments = await commentsResponse.json();
      dispatch({ type: 'FETCH_COMMENTS_SUCCESS', payload: comments });
    }
  } catch (error) {
    dispatch({ type: 'FETCH_ERROR', payload: error.message });
  }
};

// ============================================
// PATTERN 5: PARALLEL ASYNC OPERATIONS
// ============================================

/**
 * Execute multiple API calls in parallel using Promise.all
 * Faster than sequential fetching when operations are independent
 * 
 * Example: Fetch users, posts, and comments simultaneously
 */
export const parallelOperationsPattern = () => async (dispatch) => {
  try {
    dispatch({ type: 'FETCH_START' });
    
    // Make all API calls in parallel
    const [usersRes, postsRes, commentsRes] = await Promise.all([
      fetch('https://api.example.com/users'),
      fetch('https://api.example.com/posts'),
      fetch('https://api.example.com/comments')
    ]);
    
    // Parse all responses
    const [users, posts, comments] = await Promise.all([
      usersRes.json(),
      postsRes.json(),
      commentsRes.json()
    ]);
    
    // Dispatch combined result
    dispatch({
      type: 'FETCH_SUCCESS',
      payload: { users, posts, comments }
    });
  } catch (error) {
    dispatch({ type: 'FETCH_ERROR', payload: error.message });
  }
};

// ============================================
// PATTERN 6: DEBOUNCED SEARCH
// ============================================

/**
 * Debounce API calls for search input
 * Prevents API call on every keystroke
 * Only calls API after user stops typing for X milliseconds
 */
let debounceTimer;

export const debouncedSearchPattern = (searchQuery) => async (dispatch) => {
  // Clear previous timer
  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }
  
  // Set new timer
  debounceTimer = setTimeout(async () => {
    if (!searchQuery.trim()) {
      dispatch({ type: 'SEARCH_RESET' });
      return;
    }
    
    try {
      dispatch({ type: 'SEARCH_START' });
      
      const response = await fetch(
        `https://api.example.com/search?q=${encodeURIComponent(searchQuery)}`
      );
      const results = await response.json();
      
      dispatch({ 
        type: 'SEARCH_SUCCESS', 
        payload: results 
      });
    } catch (error) {
      dispatch({ 
        type: 'SEARCH_ERROR', 
        payload: error.message 
      });
    }
  }, 500); // Wait 500ms after user stops typing
};

// ============================================
// PATTERN 7: CANCELLABLE REQUESTS
// ============================================

/**
 * Cancel in-flight API requests using AbortController
 * Useful for canceling requests when user navigates away
 */
let abortController;

export const cancellableRequestPattern = () => async (dispatch) => {
  // Cancel any previous request
  if (abortController) {
    abortController.abort();
  }
  
  // Create new abort controller
  abortController = new AbortController();
  
  try {
    dispatch({ type: 'FETCH_START' });
    
    const response = await fetch('https://api.example.com/data', {
      signal: abortController.signal
    });
    
    const data = await response.json();
    
    dispatch({ type: 'FETCH_SUCCESS', payload: data });
  } catch (error) {
    // Check if error was due to abort
    if (error.name === 'AbortError') {
      console.log('Request cancelled');
      dispatch({ type: 'FETCH_CANCELLED' });
    } else {
      dispatch({ type: 'FETCH_ERROR', payload: error.message });
    }
  }
};

// Function to cancel the request from component
export const cancelRequest = () => {
  if (abortController) {
    abortController.abort();
  }
};

// ============================================
// PATTERN 8: PAGINATION
// ============================================

/**
 * Fetch paginated data efficiently
 * Only loads one page at a time
 */
export const paginationPattern = (page = 1, pageSize = 10) => async (dispatch, getState) => {
  const state = getState();
  const { pages, loading } = state.pagination;
  
  // If page already loaded, return cached result
  if (pages[page]) {
    dispatch({ 
      type: 'SET_CURRENT_PAGE', 
      payload: page 
    });
    return;
  }
  
  // Only load if not already loading
  if (loading && state.pagination.currentPage === page) {
    return;
  }
  
  try {
    dispatch({ type: 'PAGINATION_START' });
    
    const response = await fetch(
      `https://api.example.com/items?page=${page}&limit=${pageSize}`
    );
    const { data, total } = await response.json();
    
    dispatch({
      type: 'PAGINATION_SUCCESS',
      payload: { page, items: data, total }
    });
  } catch (error) {
    dispatch({ 
      type: 'PAGINATION_ERROR', 
      payload: error.message 
    });
  }
};

// ============================================
// PATTERN 9: FORM SUBMISSION WITH VALIDATION
// ============================================

/**
 * Thunk for handling complex form submission
 * Validates, clears errors, submits, handles response
 */
export const formSubmissionPattern = (formData) => async (dispatch) => {
  // Validate form
  const validation = validateForm(formData);
  if (!validation.isValid) {
    dispatch({ 
      type: 'FORM_VALIDATION_ERROR', 
      payload: validation.errors 
    });
    return;
  }
  
  // Clear previous errors
  dispatch({ type: 'FORM_CLEAR_ERRORS' });
  
  try {
    dispatch({ type: 'FORM_SUBMIT_START' });
    
    const response = await fetch('https://api.example.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message);
    }
    
    const result = await response.json();
    
    dispatch({ 
      type: 'FORM_SUBMIT_SUCCESS', 
      payload: result 
    });
  } catch (error) {
    dispatch({ 
      type: 'FORM_SUBMIT_ERROR', 
      payload: error.message 
    });
  }
};

function validateForm(data) {
  // Implement your validation logic
  return { isValid: true, errors: {} };
}

// ============================================
// PATTERN 10: AUTHENTICATION & TOKEN REFRESH
// ============================================

/**
 * Handle API calls that need authentication
 * Automatically refresh token if expired
 */
let accessToken = localStorage.getItem('accessToken');
let refreshToken = localStorage.getItem('refreshToken');

export const authenticatedRequestPattern = (endpoint, options = {}) => async (dispatch) => {
  try {
    dispatch({ type: 'FETCH_START' });
    
    // Add auth header
    const response = await fetch(`https://api.example.com${endpoint}`, {
      ...options,
      headers: {
        ...options.headers,
        'Authorization': `Bearer ${accessToken}`
      }
    });
    
    // If 401 Unauthorized, refresh token and retry
    if (response.status === 401) {
      const newAccessToken = await refreshAccessToken();
      accessToken = newAccessToken;
      
      // Retry original request with new token
      const retryResponse = await fetch(`https://api.example.com${endpoint}`, {
        ...options,
        headers: {
          ...options.headers,
          'Authorization': `Bearer ${accessToken}`
        }
      });
      
      const data = await retryResponse.json();
      dispatch({ type: 'FETCH_SUCCESS', payload: data });
      return;
    }
    
    const data = await response.json();
    dispatch({ type: 'FETCH_SUCCESS', payload: data });
  } catch (error) {
    dispatch({ type: 'FETCH_ERROR', payload: error.message });
  }
};

async function refreshAccessToken() {
  const response = await fetch('https://api.example.com/refresh', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken })
  });
  
  const { accessToken: newToken } = await response.json();
  localStorage.setItem('accessToken', newToken);
  
  return newToken;
}

// ============================================
// PATTERN 11: UNDO/REDO WITH THUNKS
// ============================================

/**
 * Implement undo/redo functionality
 * Keep history of states
 */
const history = [];
let currentIndex = -1;

export const undoRedoPattern = (value) => (dispatch, getState) => {
  const state = getState();
  
  // Remove any "future" states after current index
  history.splice(currentIndex + 1);
  
  // Add new state to history
  history.push({ ...state, value });
  currentIndex++;
  
  // Dispatch new state
  dispatch({ 
    type: 'SET_VALUE', 
    payload: value 
  });
};

export const undoPattern = () => (dispatch) => {
  if (currentIndex > 0) {
    currentIndex--;
    dispatch({ 
      type: 'RESTORE_STATE', 
      payload: history[currentIndex] 
    });
  }
};

export const redoPattern = () => (dispatch) => {
  if (currentIndex < history.length - 1) {
    currentIndex++;
    dispatch({ 
      type: 'RESTORE_STATE', 
      payload: history[currentIndex] 
    });
  }
};

// ============================================
// PATTERN 12: OPTIMISTIC UPDATES
// ============================================

/**
 * Update UI immediately, then sync with server
 * Better UX - doesn't wait for API response
 * Rollback if server fails
 */
export const optimisticUpdatePattern = (item) => async (dispatch, getState) => {
  // 1. Optimistically update state immediately
  dispatch({ 
    type: 'ITEM_UPDATED_OPTIMISTIC', 
    payload: item 
  });
  
  try {
    // 2. Send update to server
    const response = await fetch(`https://api.example.com/items/${item.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item)
    });
    
    const updatedItem = await response.json();
    
    // 3. Update with server response (in case it differs)
    dispatch({ 
      type: 'ITEM_UPDATED_CONFIRMED', 
      payload: updatedItem 
    });
  } catch (error) {
    // 4. Rollback if server request fails
    dispatch({ 
      type: 'ITEM_UPDATE_FAILED', 
      payload: { item, error: error.message } 
    });
  }
};

// ============================================
// USAGE EXAMPLES IN COMPONENTS
// ============================================

/**
 * How to use these patterns in React components:
 */

/*
import { useDispatch } from 'react-redux';
import { basicFetchPattern, retryWithBackoffPattern } from './patterns';

function MyComponent() {
  const dispatch = useDispatch();
  
  // Pattern 1: Basic fetch
  const handleFetch = () => {
    dispatch(basicFetchPattern());
  };
  
  // Pattern 2: Retry with backoff
  const handleFetchWithRetry = () => {
    dispatch(retryWithBackoffPattern(
      () => fetch('/api/data').then(r => r.json()),
      3,    // max retries
      1000  // base delay
    ));
  };
  
  // Pattern 3: Conditional fetch
  const handleConditionalFetch = () => {
    dispatch(conditionalFetchPattern());
  };
  
  return (
    <div>
      <button onClick={handleFetch}>Basic Fetch</button>
      <button onClick={handleFetchWithRetry}>Fetch with Retry</button>
      <button onClick={handleConditionalFetch}>Conditional Fetch</button>
    </div>
  );
}
*/

// ============================================
// KEY TAKEAWAYS
// ============================================

/*
✨ Redux Thunk Patterns Cheat Sheet:

1. BASIC FETCH
   - Load, Success, Error states
   - Always used!

2. RETRY WITH BACKOFF
   - Handles temporary failures
   - Exponential backoff prevents server overload

3. CONDITIONAL FETCHING
   - Check if data already cached
   - Check if request already in progress
   - Prevents duplicate API calls

4. CHAINING OPERATIONS
   - Sequential async operations
   - Use results from previous step
   - Good for dependent data

5. PARALLEL OPERATIONS
   - Multiple independent API calls
   - Faster than sequential
   - Use Promise.all()

6. DEBOUNCED SEARCH
   - Wait for user to stop typing
   - Reduces API calls
   - Better performance

7. CANCELLABLE REQUESTS
   - Cancel pending requests
   - Clean up on component unmount
   - Use AbortController

8. PAGINATION
   - Load one page at a time
   - Cache loaded pages
   - Efficient data loading

9. FORM SUBMISSION
   - Validation → serialize → submit
   - Handle server-side errors
   - Clear errors on retry

10. AUTHENTICATION
    - Auto-refresh token
    - Retry failed requests
    - Secure API communication

11. UNDO/REDO
    - Keep history of states
    - Navigate through history
    - Advanced feature

12. OPTIMISTIC UPDATES
    - Update UI immediately
    - Sync with server
    - Rollback on failure
    - Best UX!

Pick and combine these patterns for your specific needs!
*/
