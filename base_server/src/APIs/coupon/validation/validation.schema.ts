import joi from 'joi'

export interface ICreateCouponRequest {
    code: string
    discountType: 'percentage' | 'flat'
    discountValue: number
    expiresAt: string
    usageLimit?: number | null
}

export interface IValidateCouponRequest {
    code: string
}

export const createCouponSchema = joi.object<ICreateCouponRequest, true>({
    code: joi.string().min(2).max(50).required(),
    discountType: joi.string().valid('percentage', 'flat').required(),
    discountValue: joi.number().positive().required(),
    expiresAt: joi.string().isoDate().required(),
    usageLimit: joi.number().integer().min(1).allow(null, '').optional()
})

export const validateCouponSchema = joi.object<IValidateCouponRequest, true>({
    code: joi.string().min(1).max(50).required()
})