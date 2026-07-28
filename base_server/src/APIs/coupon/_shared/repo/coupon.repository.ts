import couponModel from '../models/coupon.model'

interface ICreateCouponPayload {
    code: string
    discountType: 'percentage' | 'flat'
    discountValue: number
    isActive: boolean
    expiresAt: Date
    usageLimit: number | null
    usedCount: number
    createdBy: string
}

export default {
    createCoupon: (payload: ICreateCouponPayload) => {
        return couponModel.create(payload)
    },
    getAllCoupons: () => {
        return couponModel.find({}).sort({ createdAt: -1 }).lean()
    },
    getCouponByCode: (code: string) => {
        return couponModel.findOne({ code: code.toUpperCase().trim() }).lean()
    },
    incrementCouponUsage: (couponId: string) => {
        return couponModel.findByIdAndUpdate(
            couponId,
            { $inc: { usedCount: 1 } },
            { new: true }
        )
    },
    deleteCoupon: (id: string) => {
        return couponModel.findByIdAndDelete(id)
    }
}