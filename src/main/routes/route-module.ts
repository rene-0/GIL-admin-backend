import { Router } from 'express'

export type RouteModule = {
  path: string
  router: Router
}
