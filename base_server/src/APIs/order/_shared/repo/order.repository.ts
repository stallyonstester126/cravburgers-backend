import orderModel from '../models/order.model'
import { IOrderItem } from '../types/order.interface'
import mongoose from 'mongoose'

interface IOrderCreatePayload {
    user: string
    items: IOrderItem[]
    totalAmount: number
}

export default {
    createOrder: (payload: IOrderCreatePayload) => {
        return orderModel.create(payload)
    },
    getOrdersByUser: (userId: string) => {
        return orderModel.find({ user: new mongoose.Types.ObjectId(userId) }).sort({ createdAt: -1 })
    },
    getOrderById: (id: string) => {
        return orderModel.findById(id)
    },
    getAllOrders: (filters?: { status?: string }) => {
        const query: any = {}
        if (filters?.status) {
            query.status = filters.status
        }
        return orderModel.find(query)
            .populate('user', 'name email')
            .lean()
            .sort({ createdAt: -1 })
    },
    updateOrderStatus: (orderId: string, status: string) => {
        return orderModel.findByIdAndUpdate(orderId, { status }, { new: true })
    }
}