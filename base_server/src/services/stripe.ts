import Stripe from 'stripe'
import config from '../config/config'

export const stripe = new Stripe(config.STRIPE_SECRET_KEY)

export const createPaymentIntent = async (amount: number, currency: string = 'usd'): Promise<{ clientSecret: string; paymentId: string }> => {
    const amountInCents = Math.round(amount * 100)

    const paymentIntent = await stripe.paymentIntents.create({
        amount: amountInCents,
        currency,
        automatic_payment_methods: {
            enabled: true
        }
    })

    return {
        clientSecret: paymentIntent.client_secret!,
        paymentId: paymentIntent.id
    }
}

export const retrievePaymentIntent = async (paymentId: string): Promise<Stripe.PaymentIntent> => {
    return await stripe.paymentIntents.retrieve(paymentId)
}

export default stripe