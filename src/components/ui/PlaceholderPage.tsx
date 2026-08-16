/** Temporary stand-in for pages built in later phases. */
export function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white py-20 text-center dark:border-gray-800 dark:bg-gray-900">
      <h1 className="text-xl font-semibold">{title}</h1>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Coming in a later phase.</p>
    </div>
  )
}
