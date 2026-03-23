/**
 * Redux Action Constants
 * 
 * These constants define all possible action types in the application.
 * Using constants prevents typos and makes refactoring easier.
 * 
 * Naming Convention:
 * - REQUEST: Action triggered when async operation starts
 * - SUCCESS: Action triggered when async operation completes successfully
 * - FAILURE: Action triggered when async operation fails
 */

// User-related constants
export const FETCH_USERS_REQUEST = 'FETCH_USERS_REQUEST';
export const FETCH_USERS_SUCCESS = 'FETCH_USERS_SUCCESS';
export const FETCH_USERS_FAILURE = 'FETCH_USERS_FAILURE';

// Reset action
export const RESET_USERS = 'RESET_USERS';
