import couponRepository from './_shared/repo/coupon.repository'
import { CustomError } from '../../utils/errors'

export const couponService = {
    createCouponAdmin: async (data: {
        code: string
        discountType: 'percentage' | 'flat'
        discountValue: number
        expiresAt: Date
        usageLimit?: number | null
    }, adminUserId: string) => {
        const { code, discountType, discountValue, expiresAt, usageLimit } = data

        if (discountValue <= 0) {
            throw new CustomError('Discount value must be greater than 0', 422)
        }

        if (discountType === 'percentage' && discountValue > 100) {
            throw new CustomError('Percentage discount cannot exceed 100%', 422)
        }

        const couponPayload = {
            code: code.toUpperCase().trim(),
            discountType,
            discountValue,
            isActive: true,
            expiresAt,
            usageLimit: usageLimit || null,
            usedCount: 0,
            createdBy: adminUserId
        }

        const coupon = await couponRepository.createCoupon(couponPayload)
        return coupon
    },

    getAllCouponsAdmin: async () => {
        const coupons = await couponRepository.getAllCoupons()
        return coupons
    },

    deleteCouponAdmin: async (couponId: string) => {
        const coupon = await couponRepository.deleteCoupon(couponId)
        if (!coupon) {
            throw new CustomError('Coupon not found', 404)
        }
        return coupon
    },

    validateCoupon: async (code: string) => {
        const couponCode = code.toUpperCase().trim()
        const coupon = await couponRepository.getCouponByCode(couponCode)

        if (!coupon) {
            throw new CustomError('Coupon not found', 404)
        }

        if (!coupon.isActive) {
            throw new CustomError('Coupon is inactive', 400)
        }

        if (new Date() > new Date(coupon.expiresAt)) {
            throw new CustomError('Coupon expired', 400)
        }

        if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
            throw new CustomError('Coupon usage limit reached', 400)
        }

        return coupon
    }
}