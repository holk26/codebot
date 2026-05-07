import { createFileRoute } from '@tanstack/react-router'
import TaskDetail from '../../features/tasks/components/TaskDetail'
import ProtectedRoute from '../../shared/components/ProtectedRoute'

export const Route = createFileRoute('/tasks/$taskId')({
  component: () => (
    <ProtectedRoute>
      <TaskDetail />
    </ProtectedRoute>
  ),
})
