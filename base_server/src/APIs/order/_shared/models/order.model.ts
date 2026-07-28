import mongoose from 'mongoose'
import { IOrder, IOrderItem } from '../types/order.interface'

const orderItemSchema = new mongoose.Schema<IOrderItem>({
    id: {
        type: String,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        default: 1
    }
}, { _id: false })

const orderSchema = new mongoose.Schema<IOrder>(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },
        items: {
            type: [orderItemSchema],
            required: true
        },
        totalAmount: {
            type: Number,
            required: true
        },
        status: {
            type: String,
            enum: ['pending', 'confirmed', 'preparing', 'out-for-delivery', 'delivered', 'cancelled'],
            default: 'pending'
        },
        couponCode: {
            type: String,
            default: null
        },
        discountAmount: {
            type: Number,
            default: 0
        },
        paymentMethod: {
            type: String,
            enum: ['cod', 'card'],
            required: true,
            default: 'cod'
        },
        paymentStatus: {
            type: String,
            enum: ['pending', 'paid', 'failed'],
            default: 'pending'
        },
        stripePaymentIntentId: {
            type: String,
            default: null
        }
    },
    { timestamps: true }
)

export default mongoose.model<IOrder>('Order', orderSchema)