import { Atmosphere } from '@/components/Atmosphere'
import { useAuth } from '@/features/auth/context'
import { AuthScreen } from '@/features/auth/AuthScreen'
import { TodoApp } from '@/features/todos/TodoApp'

function App() {
  const { user, initializing } = useAuth()

  return (
    <>
      <Atmosphere />
      {initializing ? (
        <div className="flex min-h-screen items-center justify-center">
          <span className="text-sm text-zinc-600">Loading your list…</span>
        </div>
      ) : user ? (
        <TodoApp />
      ) : (
        <AuthScreen />
      )}
    </>
  )
}

export default App
