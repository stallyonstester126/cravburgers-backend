import { NextFunction, Request, Response } from 'express'
import httpResponse from '../../handlers/httpResponse'
import responseMessage from '../../constant/responseMessage'
import httpError from '../../handlers/errorHandler/httpError'
import { CustomError } from '../../utils/errors'
import asyncHandler from '../../handlers/async'
import { orderService } from './order.service'

export default {
    placeOrder: asyncHandler(async (request: Request, response: Response, next: NextFunction) => {
        try {
            const { items, couponCode, paymentMethod, stripePaymentIntentId } = request.body
            const userId = (request as any).authenticatedUser._id

            const order = await orderService.placeOrder(userId.toString(), items, couponCode, paymentMethod, stripePaymentIntentId)

            httpResponse(response, request, 201, responseMessage.SUCCESS, order)
        } catch (error: any) {
            if (error instanceof CustomError) {
                httpError(next, error, request, error.statusCode)
            } else {
                httpError(next, error, request, 500)
            }
        }
    }),

    createPaymentIntent: asyncHandler(async (request: Request, response: Response, next: NextFunction) => {
        try {
            const { items, couponCode } = request.body

            if (!items || items.length === 0) {
                throw new CustomError('Items array cannot be empty', 422)
            }

            const { clientSecret, paymentId } = await orderService.createPaymentIntent(items, couponCode)

            httpResponse(response, request, 200, responseMessage.SUCCESS, { clientSecret, paymentId })
        } catch (error: any) {
            if (error instanceof CustomError) {
                httpError(next, error, request, error.statusCode)
            } else {
                httpError(next, error, request, 500)
            }
        }
    }),

    getMyOrders: asyncHandler(async (request: Request, response: Response, next: NextFunction) => {
        try {
            const userId = (request as any).authenticatedUser._id

            const orders = await orderService.getMyOrders(userId.toString())

            httpResponse(response, request, 200, responseMessage.SUCCESS, orders)
        } catch (error: any) {
            if (error instanceof CustomError) {
                httpError(next, error, request, error.statusCode)
            } else {
                httpError(next, error, request, 500)
            }
        }
    }),

    getAllOrders: asyncHandler(async (request: Request, response: Response, next: NextFunction) => {
        try {
            const { status } = request.query
            const filters: { status?: string } = {}
            if (status) {
                filters.status = status as string
            }

            const orders = await orderService.getAllOrdersAdmin(filters)

            httpResponse(response, request, 200, responseMessage.SUCCESS, orders)
        } catch (error: any) {
            if (error instanceof CustomError) {
                httpError(next, error, request, error.statusCode)
            } else {
                httpError(next, error, request, 500)
            }
        }
    }),

    updateOrderStatus: asyncHandler(async (request: Request, response: Response, next: NextFunction) => {
        try {
            const { orderId } = request.params
            const { status } = request.body

            const order = await orderService.updateOrderStatusAdmin(orderId, status)

            httpResponse(response, request, 200, responseMessage.SUCCESS, order)
        } catch (error: any) {
            if (error instanceof CustomError) {
                httpError(next, error, request, error.statusCode)
            } else {
                httpError(next, error, request, 500)
            }
        }
    })
}