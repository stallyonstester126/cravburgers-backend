import joi from 'joi'
import { IOrderItem, PaymentMethod } from '../_shared/types/order.interface'

export interface IPlaceOrderRequest {
    items: IOrderItem[]
    couponCode?: string
    paymentMethod: PaymentMethod
    stripePaymentIntentId?: string
}

export interface IUpdateOrderStatusRequest {
    status: 'pending' | 'confirmed' | 'preparing' | 'out-for-delivery' | 'delivered' | 'cancelled'
}

export interface ICreatePaymentIntentRequest {
    items: IOrderItem[]
    couponCode?: string
}

export const placeOrderSchema = joi.object<IPlaceOrderRequest, true>({
    items: joi.array().items(
        joi.object({
            id: joi.string().required(),
            name: joi.string().required(),
            price: joi.number().positive().required(),
            quantity: joi.number().integer().positive().required()
        })
    ).min(1).required(),
    couponCode: joi.string().allow('').optional(),
    paymentMethod: joi.string().valid('cod', 'card').default('cod'),
    stripePaymentIntentId: joi.string().optional()
})

export const createPaymentIntentSchema = joi.object<ICreatePaymentIntentRequest, true>({
    items: joi.array().items(
        joi.object({
            id: joi.string().required(),
            name: joi.string().required(),
            price: joi.number().positive().required(),
            quantity: joi.number().integer().positive().required()
        })
    ).min(1).required(),
    couponCode: joi.string().allow('').optional()
})

export const updateOrderStatusSchema = joi.object<IUpdateOrderStatusRequest, true>({
    status: joi.string().valid('pending', 'confirmed', 'preparing', 'out-for-delivery', 'delivered', 'cancelled').required()
})