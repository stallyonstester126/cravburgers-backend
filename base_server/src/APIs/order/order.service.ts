import orderRepository from './_shared/repo/order.repository'
import { retrievePaymentIntent, createPaymentIntent } from '../../services/stripe'
import { IOrderItem, PaymentMethod, PaymentStatus } from './_shared/types/order.interface'
import { calculateOrderTotal } from './order.utils'

const ORDER_STATUSES = ['pending', 'confirmed', 'preparing', 'out-for-delivery', 'delivered', 'cancelled'] as const

export const orderService = {
placeOrder: async (
        userId: string,
        items: IOrderItem[],
        couponCode?: string,
        paymentMethod: PaymentMethod = 'cod',
        stripePaymentIntentId?: string
    ) => {
        const { totalAmount, discountAmount, appliedCouponCode } = await calculateOrderTotal(items, couponCode)

        let paymentStatus: PaymentStatus = 'pending'

        // If card payment, verify the PaymentIntent
        if (paymentMethod === 'card') {
            if (!stripePaymentIntentId) {
                throw new Error('PaymentIntent ID is required for card payments')
            }

            const paymentIntent = await retrievePaymentIntent(stripePaymentIntentId)

            if (paymentIntent.status !== 'succeeded') {
                throw new Error('Payment not completed. Please complete payment before placing order.')
            }

            // Verify the amount matches
            const expectedAmount = Math.round(totalAmount * 100)
            if (paymentIntent.amount !== expectedAmount) {
                throw new Error('Payment amount mismatch')
            }

            paymentStatus = 'paid'
        }

        const orderPayload = {
            user: userId,
            items,
            totalAmount,
            couponCode: appliedCouponCode,
            discountAmount,
            paymentMethod,
            paymentStatus,
            stripePaymentIntentId: stripePaymentIntentId || null
        }

        const order = await orderRepository.createOrder(orderPayload)
        return order
    },

    createPaymentIntent: async (
        items: IOrderItem[],
        couponCode?: string
    ) => {
        const { totalAmount } = await calculateOrderTotal(items, couponCode)
        return await createPaymentIntent(totalAmount)
    },

    getMyOrders: async (userId: string) => {
        const orders = await orderRepository.getOrdersByUser(userId)
        return orders
    },
    getAllOrdersAdmin: async (filters?: { status?: string }) => {
        const orders = await orderRepository.getAllOrders(filters)
        return orders
    },
    updateOrderStatusAdmin: async (orderId: string, status: string) => {
        if (!ORDER_STATUSES.includes(status as any)) {
            throw new Error(`Invalid status. Allowed: ${ORDER_STATUSES.join(', ')}`)
        }

        const order = await orderRepository.updateOrderStatus(orderId, status)
        if (!order) {
            throw new Error('Order not found')
        }
        return order
    }
}