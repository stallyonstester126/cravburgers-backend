import { Application } from 'express'
import { API_ROOT } from '../constant/application'

import General from './router'
import authRoutes from './user/authentication'
import userManagementRoutes from './user/management'
import orderRoutes from './order'
import adminRoutes from './admin'
import couponRoutes from './coupon'

const App = (app: Application) => {
    app.use(`${API_ROOT}`, General)
    app.use(`${API_ROOT}`, authRoutes)
    app.use(`${API_ROOT}/user`, userManagementRoutes)
    app.use(`${API_ROOT}/order`, orderRoutes)
    app.use(`${API_ROOT}/admin`, adminRoutes)
    app.use(`${API_ROOT}/coupon`, couponRoutes)
}

export default App
