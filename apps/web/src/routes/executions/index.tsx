import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/executions/')({
  component: RouteComponent,
})

function RouteComponent() {
  return <div>Hello "/executions/"!</div>
}
