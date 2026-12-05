// Plans load on demand (each is its own file), so the main app bundle stays small.
const planLoaders = import.meta.glob('./plans/*.json')

export async function loadStarterPlan(slug) {
  const loader = planLoaders[`./plans/${slug}.json`]
  if (!loader) return null
  const mod = await loader()
  return mod.default?.modules ?? null
}

export function hasStarterPlan(slug) {
  return `./plans/${slug}.json` in planLoaders
}
