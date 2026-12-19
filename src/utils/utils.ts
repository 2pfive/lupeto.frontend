import type { Router, RouteLocationRaw } from "vue-router"


interface RedirectOptions {
  name?: string
  path?: string
  params?: Record<string, any>
  query?: Record<string, any>
  replace?: boolean
}


export function redirectTo(router: Router, options: RedirectOptions) {
  const route: RouteLocationRaw = {
    ...(options.name && { name: options.name }),
    ...(options.path && { path: options.path }),
    ...(options.params && { params: options.params }),
    ...(options.query && { query: options.query }),
  }

  if (options.replace) {
    return router.replace(route)
  }

  return router.push(route)
}


export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message: string;
}