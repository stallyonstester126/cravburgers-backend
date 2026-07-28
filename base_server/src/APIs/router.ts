import { Router } from 'express'
import controller from './controller'
import rateLimiter from '../middlewares/rateLimiter'
import authenticate from '../middlewares/authenticate'

const router = Router()

router.route('/self').get(rateLimiter, controller.self)
router.route('/health').get(controller.health)
router.route('/me').get(rateLimiter, authenticate, controller.me)

export default router
