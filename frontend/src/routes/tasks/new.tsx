import { createFileRoute } from '@tanstack/react-router'
import TaskCreate from '../../features/tasks/components/TaskCreate'
import ProtectedRoute from '../../shared/components/ProtectedRoute'

export const Route = createFileRoute('/tasks/new')({
  component: () => (
    <ProtectedRoute>
      <TaskCreate />
    </ProtectedRoute>
  ),
})
