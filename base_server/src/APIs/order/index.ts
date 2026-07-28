import { Router } from 'express'
import orderController from './order.controller'
import authenticate from '../../middlewares/authenticate'
import authenticateAdmin from '../../middlewares/authenticateAdmin'
import { authorize } from '../../middlewares/authorize'
import rateLimiter from '../../middlewares/rateLimiter'
import { validateSchema } from '../../utils/joi-validate'
import { placeOrderSchema, updateOrderStatusSchema, createPaymentIntentSchema } from './validation/validation.schema'
import httpError from '../../handlers/errorHandler/httpError'
import { EUserRoles } from '../../constant/users'

const router = Router()

router.route('/')
    .post(rateLimiter, authenticate, async (request, response, next) => {
        const { error } = validateSchema(placeOrderSchema, request.body)
        if (error) {
            return httpError(next, error, request, 422)
        }
        orderController.placeOrder(request, response, next)
    })

router.route('/create-payment-intent')
    .post(rateLimiter, authenticate, async (request, response, next) => {
        const { error } = validateSchema(createPaymentIntentSchema, request.body)
        if (error) {
            return httpError(next, error, request, 422)
        }
        orderController.createPaymentIntent(request, response, next)
    })

router.route('/my-orders')
    .get(rateLimiter, authenticate, orderController.getMyOrders)

// Admin routes - require ADMIN or STAFF role (using admin cookie)
router.route('/')
    .get(rateLimiter, authenticateAdmin, authorize(EUserRoles.ADMIN, EUserRoles.STAFF), orderController.getAllOrders)

router.route('/:orderId/status')
    .patch(rateLimiter, authenticateAdmin, authorize(EUserRoles.ADMIN, EUserRoles.STAFF), async (request, response, next) => {
        const { error } = validateSchema(updateOrderStatusSchema, request.body)
        if (error) {
            return httpError(next, error, request, 422)
        }
        orderController.updateOrderStatus(request, response, next)
    })

export default router