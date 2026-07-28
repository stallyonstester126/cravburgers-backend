import { NextFunction, Request, Response } from 'express'
import httpResponse from '../../handlers/httpResponse'
import responseMessage from '../../constant/responseMessage'
import httpError from '../../handlers/errorHandler/httpError'
import { CustomError } from '../../utils/errors'
import asyncHandler from '../../handlers/async'
import { couponService } from './coupon.service'

export default {
    createCoupon: asyncHandler(async (request: Request, response: Response, next: NextFunction) => {
        try {
            const { code, discountType, discountValue, expiresAt, usageLimit } = request.body
            const adminUserId = (request as any).authenticatedUser._id

            const coupon = await couponService.createCouponAdmin(
                { code, discountType, discountValue, expiresAt: new Date(expiresAt), usageLimit },
                adminUserId.toString()
            )

            httpResponse(response, request, 201, responseMessage.SUCCESS, coupon)
        } catch (error: any) {
            if (error instanceof CustomError) {
                httpError(next, error, request, error.statusCode)
            } else {
                httpError(next, error, request, 500)
            }
        }
    }),

    getAllCoupons: asyncHandler(async (request: Request, response: Response, next: NextFunction) => {
        try {
            const coupons = await couponService.getAllCouponsAdmin()
            httpResponse(response, request, 200, responseMessage.SUCCESS, coupons)
        } catch (error: any) {
            if (error instanceof CustomError) {
                httpError(next, error, request, error.statusCode)
            } else {
                httpError(next, error, request, 500)
            }
        }
    }),

    deleteCoupon: asyncHandler(async (request: Request, response: Response, next: NextFunction) => {
        try {
            const { id } = request.params
            const coupon = await couponService.deleteCouponAdmin(id)
            httpResponse(response, request, 200, responseMessage.SUCCESS, coupon)
        } catch (error: any) {
            if (error instanceof CustomError) {
                httpError(next, error, request, error.statusCode)
            } else {
                httpError(next, error, request, 500)
            }
        }
    }),

    validateCoupon: asyncHandler(async (request: Request, response: Response, next: NextFunction) => {
        try {
            const { code } = request.body
            const coupon = await couponService.validateCoupon(code)
            
            httpResponse(response, request, 200, responseMessage.SUCCESS, {
                discountType: coupon.discountType,
                discountValue: coupon.discountValue,
                code: coupon.code
            })
        } catch (error: any) {
            if (error instanceof CustomError) {
                httpError(next, error, request, error.statusCode)
            } else {
                httpError(next, error, request, 500)
            }
        }
    })
}