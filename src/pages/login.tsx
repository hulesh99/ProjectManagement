import { useState } from 'react';
import { useRouter } from 'next/router';

export default function Login() {
  const [username, setUsername] = useState('');
  const router = useRouter();

  async function handleLogin(e: any) {
    e.preventDefault();

    await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username }),
    });

    router.push('/projects');
  }

  return (
    <main style={{ maxWidth: 350, margin: '4rem auto' }}>
      <h2>Login</h2>
      <form onSubmit={handleLogin}>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your username"
        />
        <button>Continue</button>
      </form>
    </main>
  );
}
