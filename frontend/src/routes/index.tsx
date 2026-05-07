import { createFileRoute } from '@tanstack/react-router'
import RepoList from '../features/repos/components/RepoList'
import ProtectedRoute from '../shared/components/ProtectedRoute'

export const Route = createFileRoute('/')({
  component: () => (
    <ProtectedRoute>
      <RepoList />
    </ProtectedRoute>
  ),
})
