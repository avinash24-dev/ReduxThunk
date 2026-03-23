import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUsers, fetchUsersWithRetry, resetUsers } from '../redux/actions';
import UserCard from './UserCard';
import './UsersList.css';

/**
 * UsersList Component
 * 
 * This component demonstrates:
 * 1. useDispatch: Hook to dispatch actions (including thunks)
 * 2. useSelector: Hook to select data from Redux store
 * 3. useEffect: Hook to trigger async actions on mount
 * 
 * Redux Hooks vs Connect:
 * 
 * OLD WAY (Connect HOC):
 * const mapStateToProps = (state) => ({ users: state.users.users });
 * const mapDispatchToProps = { fetchUsers };
 * export default connect(mapStateToProps, mapDispatchToProps)(UsersList);
 * 
 * NEW WAY (Hooks - More concise and functional):
 * const users = useSelector(state => state.users.users);
 * const dispatch = useDispatch();
 */
function UsersList() {
  // ============================================
  // HOOKS: CONNECTING TO REDUX
  // ============================================

  /**
   * useDispatch Hook
   * 
   * Returns the dispatch function to send actions to Redux.
   * This allows us to:
   * - Dispatch synchronous actions: dispatch(actionCreator())
   * - Dispatch thunks: dispatch(fetchUsers())
   * - Dispatch multiple actions in sequence
   */
  const dispatch = useDispatch();

  /**
   * useSelector Hook
   * 
   * Subscribes to Redux store and returns selected data.
   * Re-renders component only when selected data changes.
   * Multiple useSelector calls are fine - each is tracked independently.
   */
  const loading = useSelector((state) => state.users.loading);
  const users = useSelector((state) => state.users.users);
  const error = useSelector((state) => state.users.error);

  // ============================================
  // EFFECT: FETCH DATA ON MOUNT
  // ============================================

  /**
   * useEffect Hook with Thunk
   * 
   * When component mounts:
   * 1. Dispatch fetchUsers() thunk
   * 2. Thunk middleware intercepts the function
   * 3. Thunk executes: dispatch(request) → API call → dispatch(success/failure)
   * 4. Reducer updates state
   * 5. Component re-renders with new data
   * 
   * Empty dependency array [] means this runs only on mount
   * (equivalent to componentDidMount in class components)
   */
  useEffect(() => {
    // Dispatch the thunk action
    dispatch(fetchUsers());
  }, [dispatch]);

  // ============================================
  // EVENT HANDLERS
  // ============================================

  const handleRetry = () => {
    console.log('Retrying with exponential backoff...');
    dispatch(fetchUsersWithRetry(3));
  };

  const handleReset = () => {
    dispatch(resetUsers());
  };

  // ============================================
  // RENDER: HANDLE DIFFERENT STATES
  // ============================================

  return (
    <div className="users-list-container">
      {/* Loading State */}
      {loading && (
        <div className="state-message loading">
          <div className="spinner"></div>
          <p>📡 Fetching users from API...</p>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="state-message error">
          <p>❌ Error: {error}</p>
          <div className="button-group">
            <button onClick={handleRetry} className="btn btn-retry">
              🔄 Retry with Backoff
            </button>
            <button onClick={handleReset} className="btn btn-reset">
              ⟲ Reset
            </button>
          </div>
        </div>
      )}

      {/* Success State - Empty */}
      {!loading && users.length === 0 && !error && (
        <div className="state-message empty">
          <p>📭 No users found</p>
          <button onClick={() => dispatch(fetchUsers())} className="btn btn-primary">
            🔄 Fetch Users
          </button>
        </div>
      )}

      {/* Success State - Data Loaded */}
      {!loading && users.length > 0 && (
        <div>
          <div className="users-header">
            <h2>✅ Users Loaded Successfully ({users.length})</h2>
            <div className="button-group">
              <button onClick={() => dispatch(fetchUsers())} className="btn btn-primary">
                🔄 Refresh
              </button>
              <button onClick={handleReset} className="btn btn-reset">
                ⟲ Reset
              </button>
            </div>
          </div>

          <div className="users-grid">
            {users.map((user) => (
              <UserCard key={user.id} user={user} />
            ))}
          </div>

          {/* Redux State Inspector (for learning purposes) */}
          <details className="state-inspector">
            <summary>📊 Redux State Inspector (for debugging)</summary>
            <pre>
              {JSON.stringify(
                {
                  loading,
                  userCount: users.length,
                  error,
                },
                null,
                2
              )}
            </pre>
          </details>
        </div>
      )}
    </div>
  );
}

export default UsersList;
