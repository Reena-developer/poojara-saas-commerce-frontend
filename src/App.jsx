// src/App.jsx
import { AuthProvider } from '@/features/auth/context/AuthContext'
import AppRouter from '@/routes'

export default function App() {
  return <AuthProvider><AppRouter /></AuthProvider>
}
