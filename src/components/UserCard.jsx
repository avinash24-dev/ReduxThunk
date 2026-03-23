import React from 'react';
import './UserCard.css';

/**
 * UserCard Component
 * 
 * A reusable presentational component that displays individual user information.
 * 
 * This component receives data as a prop and doesn't interact with Redux directly.
 * It's a "dumb" or "presentational" component (as opposed to "smart" containers).
 * 
 * Benefits of this separation:
 * - Easy to test (just pass different props)
 * - Highly reusable across different parts of the app
 * - Clear responsibility: just render UI
 * 
 * @param {Object} user - User object with id, name, email, phone, company
 */
function UserCard({ user }) {
  return (
    <div className="user-card">
      <div className="user-header">
        <div className="user-avatar">
          {user.name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .toUpperCase()}
        </div>
        <div className="user-info-header">
          <h3>{user.name}</h3>
          <p className="user-username">@{user.username}</p>
        </div>
      </div>

      <div className="user-details">
        <div className="detail-row">
          <span className="detail-label">✉️ Email:</span>
          <a href={`mailto:${user.email}`} className="detail-value">
            {user.email}
          </a>
        </div>

        <div className="detail-row">
          <span className="detail-label">📞 Phone:</span>
          <a href={`tel:${user.phone}`} className="detail-value">
            {user.phone}
          </a>
        </div>

        <div className="detail-row">
          <span className="detail-label">🌐 Website:</span>
          <a href={`https://${user.website}`} target="_blank" rel="noopener noreferrer" className="detail-value">
            {user.website}
          </a>
        </div>

        <div className="detail-row">
          <span className="detail-label">🏢 Company:</span>
          <span className="detail-value">{user.company.name}</span>
        </div>
      </div>

      <div className="user-footer">
        <div className="geo-info">
          <span>📍 {user.address.city}, {user.address.country || 'Country'}</span>
        </div>
      </div>
    </div>
  );
}

export default UserCard;
