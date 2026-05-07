import { createFileRoute } from '@tanstack/react-router'
import TaskList from '../../features/tasks/components/TaskList'
import ProtectedRoute from '../../shared/components/ProtectedRoute'

export const Route = createFileRoute('/tasks/')({
  component: () => (
    <ProtectedRoute>
      <TaskList />
    </ProtectedRoute>
  ),
})
