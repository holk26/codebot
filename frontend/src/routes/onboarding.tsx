import { createFileRoute } from '@tanstack/react-router'
import OnboardingForm from '../features/onboarding/components/OnboardingForm'

export const Route = createFileRoute('/onboarding')({
  component: OnboardingForm,
})
