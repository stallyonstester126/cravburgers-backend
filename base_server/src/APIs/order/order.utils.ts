import couponRepository from '../coupon/_shared/repo/coupon.repository'

export interface IOrderCalculationResult {
    subtotal: number
    totalAmount: number
    discountAmount: number
    appliedCouponCode: string | null
}

export async function calculateOrderTotal(
    items: { id: string; name: string; price: number; quantity: number }[],
    couponCode?: string
): Promise<IOrderCalculationResult> {
    if (!items || items.length === 0) {
        throw new Error('Items array cannot be empty')
    }

    // Calculate subtotal
    const subtotal = items.reduce((sum, item) => {
        return sum + item.price * item.quantity
    }, 0)

    let totalAmount = subtotal
    let discountAmount = 0
    let appliedCouponCode = null

    // If coupon code provided, validate and apply discount
    if (couponCode) {
        const coupon = await couponRepository.getCouponByCode(couponCode)

        if (coupon && coupon.isActive && new Date() <= new Date(coupon.expiresAt) &&
            (coupon.usageLimit === null || coupon.usedCount < coupon.usageLimit)) {

            if (coupon.discountType === 'percentage') {
                discountAmount = Math.round((subtotal * coupon.discountValue) / 100)
            } else {
                discountAmount = coupon.discountValue
            }

            // Don't let discount exceed subtotal
            if (discountAmount > subtotal) {
                discountAmount = subtotal
            }

            totalAmount = subtotal - discountAmount
            appliedCouponCode = coupon.code
        }
    }

    return {
        subtotal,
        totalAmount,
        discountAmount,
        appliedCouponCode
    }
}