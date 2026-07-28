import { Document } from 'mongoose'
import { Types } from 'mongoose'

export interface ICoupon extends Document {
    code: string
    discountType: 'percentage' | 'flat'
    discountValue: number
    isActive: boolean
    expiresAt: Date
    usageLimit: number | null
    usedCount: number
    createdBy: Types.ObjectId | string
    createdAt: Date
    updatedAt: Date
}

export interface ICreateCouponRequest {
    code: string
    discountType: 'percentage' | 'flat'
    discountValue: number
    expiresAt: Date
    usageLimit?: number | null
}