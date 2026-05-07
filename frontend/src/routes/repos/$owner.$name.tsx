import { createFileRoute } from '@tanstack/react-router'
import RepoDetail from '../../features/repos/components/RepoDetail'
import ProtectedRoute from '../../shared/components/ProtectedRoute'

export const Route = createFileRoute('/repos/$owner/$name')({
  component: () => (
    <ProtectedRoute>
      <RepoDetail />
    </ProtectedRoute>
  ),
})
