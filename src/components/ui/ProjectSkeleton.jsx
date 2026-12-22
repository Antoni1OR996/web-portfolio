// Silueta estática de una tarjeta. La carga se anuncia en la región de estado.
export default function ProjectSkeleton() {
  return (
    <div aria-hidden="true" className="rounded-lg border border-line bg-surface p-5">
      <div className="h-6 w-1/2 rounded bg-raised" />
      <div className="mt-4 h-4 w-full rounded bg-raised" />
      <div className="mt-2 h-4 w-4/5 rounded bg-raised" />
      <div className="mt-5 h-4 w-2/5 rounded bg-raised" />
      <div className="mt-2 h-4 w-1/3 rounded bg-raised" />
      <div className="mt-5 h-5 w-2/5 rounded bg-raised" />
    </div>
  )
}
