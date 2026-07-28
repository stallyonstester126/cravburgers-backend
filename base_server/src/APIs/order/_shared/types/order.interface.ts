import { Document, Types } from 'mongoose'
import { Request } from 'express'

export interface IOrderItem {
    id: string
    name: string
    price: number
    quantity: number
}

export type PaymentMethod = 'cod' | 'card'
export type PaymentStatus = 'pending' | 'paid' | 'failed'

export interface IOrder extends Document {
    user: Types.ObjectId | string
    items: IOrderItem[]
    totalAmount: number
    status: 'pending' | 'confirmed' | 'preparing' | 'out-for-delivery' | 'delivered' | 'cancelled'
    couponCode?: string
    discountAmount?: number
    paymentMethod: PaymentMethod
    paymentStatus: PaymentStatus
    stripePaymentIntentId?: string
    createdAt: Date
    updatedAt: Date
}

export interface ICreateOrderRequest {
    userId: string
    items: IOrderItem[]
    couponCode?: string
    paymentMethod: PaymentMethod
    stripePaymentIntentId?: string
}

export interface IOrderRequest extends Request {
    body: ICreateOrderRequest
}