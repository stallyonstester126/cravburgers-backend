import mongoose from 'mongoose'
import { ICoupon } from '../types/coupon.interface'

const couponSchema = new mongoose.Schema<ICoupon>(
    {
        code: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },
        discountType: {
            type: String,
            enum: ['percentage', 'flat'],
            required: true
        },
        discountValue: {
            type: Number,
            required: true
        },
        isActive: {
            type: Boolean,
            default: true
        },
        expiresAt: {
            type: Date,
            required: true
        },
        usageLimit: {
            type: Number,
            default: null
        },
        usedCount: {
            type: Number,
            default: 0
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        }
    },
    { timestamps: true }
)

export default mongoose.model<ICoupon>('Coupon', couponSchema)