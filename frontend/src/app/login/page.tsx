import React from 'react';

import LoginContainer from '@/components/Features/Auth/LoginContainer';

export default function LoginPage() {
  return (
    <main
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        padding: '20px',
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '8px', color: '#fff' }}>Welcome Back</h1>
        <p style={{ color: 'var(--text-secondary)' }}>
          Sign in to your Laravel Advanced Learning account.
        </p>
      </div>

      <LoginContainer />
    </main>
  );
}
