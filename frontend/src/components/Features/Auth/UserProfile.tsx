import React from 'react';

import { checkAuthAction, logoutAction } from '@/actions/authActions';

export default async function UserProfile() {
  const result = await checkAuthAction();

  if (!result.data) {
    return null;
  }

  return (
    <div
      style={{
        position: 'absolute',
        top: 20,
        right: 20,
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '8px 16px',
        background: 'rgba(0,0,0,0.3)',
        borderRadius: '12px',
        border: '1px solid var(--border-color)',
      }}
    >
      <div
        style={{
          width: '32px',
          height: '32px',
          borderRadius: '50%',
          background: 'var(--accent)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          color: '#fff',
          fontWeight: 'bold',
          fontSize: '0.9rem',
        }}
      >
        {result.data.name.charAt(0).toUpperCase()}
      </div>
      <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 500 }}>
        {result.data.name}
      </span>
      <div style={{ width: '1px', height: '20px', background: 'var(--border-color)' }} />
      <form action={logoutAction}>
        <button
          type="submit"
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--accent)',
            cursor: 'pointer',
            fontSize: '0.9rem',
            fontWeight: 600,
            padding: 0,
          }}
        >
          Logout
        </button>
      </form>
    </div>
  );
}
