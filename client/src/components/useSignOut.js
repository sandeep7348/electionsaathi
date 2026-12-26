import { useState } from 'react';
import { readError } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export function useSignOut() {
  const { signOut } = useAuth(), [problem, setProblem] = useState('');
  return { problem, leave: async () => { setProblem(''); try { await signOut(); } catch (e) { setProblem(readError(e).code); } } };
}
