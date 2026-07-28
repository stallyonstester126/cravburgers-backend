import { Router } from 'express'
import adminController from './admin.controller'
import rateLimiter from '../../middlewares/rateLimiter'
import authenticateAdmin from '../../middlewares/authenticateAdmin'

const router = Router()

router.route('/login')
    .post(rateLimiter, adminController.login)

router.route('/me')
    .get(rateLimiter, authenticateAdmin, adminController.me)

router.route('/logout')
    .put(rateLimiter, authenticateAdmin, adminController.logout)

router.route('/test')
    .get(
        rateLimiter,
        authenticateAdmin,
        (request, response) => {
            const req = request as any
            response.json({
                message: 'You have admin access',
                role: req.authenticatedUser.role,
                user: {
                    _id: req.authenticatedUser._id,
                    name: req.authenticatedUser.name,
                    email: req.authenticatedUser.email
                }
            })
        }
    )

export default router