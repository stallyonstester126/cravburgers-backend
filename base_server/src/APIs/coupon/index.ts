import { Router } from 'express'
import couponController from './coupon.controller'
import authenticate from '../../middlewares/authenticate'
import authenticateAdmin from '../../middlewares/authenticateAdmin'
import { authorize } from '../../middlewares/authorize'
import rateLimiter from '../../middlewares/rateLimiter'
import { validateSchema } from '../../utils/joi-validate'
import { createCouponSchema, validateCouponSchema } from './validation/validation.schema'
import httpError from '../../handlers/errorHandler/httpError'
import { EUserRoles } from '../../constant/users'

const router = Router()

router.route('/')
    .post(
        rateLimiter,
        authenticateAdmin,
        authorize(EUserRoles.ADMIN, EUserRoles.STAFF),
        async (request, response, next) => {
            const { error } = validateSchema(createCouponSchema, request.body)
            if (error) {
                return httpError(next, error, request, 422)
            }
            couponController.createCoupon(request, response, next)
        }
    )
    .get(
        rateLimiter,
        authenticateAdmin,
        authorize(EUserRoles.ADMIN, EUserRoles.STAFF),
        couponController.getAllCoupons
    )

router.route('/:id')
    .delete(
        rateLimiter,
        authenticateAdmin,
        authorize(EUserRoles.ADMIN, EUserRoles.STAFF),
        couponController.deleteCoupon
    )

router.route('/validate')
    .post(
        rateLimiter,
        authenticate,
        async (request, response, next) => {
            const { error } = validateSchema(validateCouponSchema, request.body)
            if (error) {
                return httpError(next, error, request, 422)
            }
            couponController.validateCoupon(request, response, next)
        }
    )

export default router