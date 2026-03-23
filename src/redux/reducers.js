import {
  FETCH_USERS_REQUEST,
  FETCH_USERS_SUCCESS,
  FETCH_USERS_FAILURE,
  RESET_USERS,
} from './constants';

/**
 * Initial State for Users
 * 
 * loading: Indicates if a request is in progress
 * users: Array of user objects fetched from API
 * error: Error message if the request fails
 */
const initialState = {
  loading: false,
  users: [],
  error: null,
};

/**
 * Users Reducer
 * 
 * Pure function that takes current state and action,
 * and returns new state based on the action type.
 * 
 * Pure Function Rules:
 * - Must not modify the original state (immutability)
 * - Should return the same output for the same input
 * - Must not have side effects
 * 
 * @param {Object} state - Current state
 * @param {Object} action - Action object with type and payload
 * @returns {Object} New state
 */
export const usersReducer = (state = initialState, action) => {
  switch (action.type) {
    case FETCH_USERS_REQUEST:
      // When request starts, set loading to true and clear any previous errors
      return {
        ...state,
        loading: true,
        error: null,
      };

    case FETCH_USERS_SUCCESS:
      // When request succeeds, update users array and stop loading
      return {
        ...state,
        loading: false,
        users: action.payload,
        error: null,
      };

    case FETCH_USERS_FAILURE:
      // When request fails, set error message and stop loading
      return {
        ...state,
        loading: false,
        users: [],
        error: action.payload,
      };

    case RESET_USERS:
      // Reset to initial state
      return initialState;

    default:
      // If action type is not recognized, return current state unchanged
      return state;
  }
};

export default usersReducer;
