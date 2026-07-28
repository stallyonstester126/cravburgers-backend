import { NextFunction, Request, Response } from 'express'
import httpResponse from '../../handlers/httpResponse'
import responseMessage from '../../constant/responseMessage'
import httpError from '../../handlers/errorHandler/httpError'
import { CustomError } from '../../utils/errors'
import asyncHandler from '../../handlers/async'
import { loginService } from '../user/authentication/authentication.service'
import { EUserRoles } from '../../constant/users'
import config from '../../config/config'

export default {
    login: asyncHandler(async (request: Request, response: Response, next: NextFunction) => {
        try {
            const { email, password } = request.body

            // Payload validation
            if (!email || !password) {
                return httpError(next, new CustomError('Email and password are required', 422), request, 422)
            }

            const isLoggedIn = await loginService({ email, password })
            if (isLoggedIn.success === true) {
                const user = isLoggedIn.user
                // Check if user is admin or staff
                if (user.role !== EUserRoles.ADMIN && user.role !== EUserRoles.STAFF) {
                    return httpError(next, new CustomError('You do not have permission to access the admin panel', 403), request, 403)
                }

                // Sending cookies with admin-specific names
                response
                    .cookie('admin_accessToken', isLoggedIn.accessToken, {
                        path: '/v1',
                        sameSite: config.ENV === 'production' ? 'none' : 'lax',
                        maxAge: 1000 * 60 * 60 * 24, // 24 hours
                        httpOnly: true,
                        secure: config.ENV === 'production'
                    })
                    .cookie('admin_refreshToken', isLoggedIn.refreshToken, {
                        path: '/v1',
                        sameSite: config.ENV === 'production' ? 'none' : 'lax',
                        maxAge: 1000 * 60 * 60 * 24 * 30, // 30 days
                        httpOnly: true,
                        secure: config.ENV === 'production'
                    })

                httpResponse(response, request, 200, responseMessage.auth.LOGIN_SUCCESSFUL, {
                    user: {
                        _id: user._id,
                        name: user.name,
                        email: user.email,
                        role: user.role
                    }
                })
            }
        } catch (error) {
            if (error instanceof CustomError) {
                httpError(next, error, request, error.statusCode)
            } else {
                httpError(next, error, request, 500)
            }
        }
    }),

    me: asyncHandler(async (request: Request, response: Response, next: NextFunction) => {
        try {
            const req = request as any
            if (!req.authenticatedUser) {
                return httpError(next, new Error(responseMessage.UNAUTHORIZED), request, 401)
            }

            const user = req.authenticatedUser
            httpResponse(response, request, 200, responseMessage.SUCCESS, user)
        } catch (error) {
            httpError(next, error, request, 500)
        }
    }),

    logout: asyncHandler(async (request: Request, response: Response, next: NextFunction) => {
        try {
            const { cookies } = request
            const { admin_refreshToken } = cookies as {
                admin_refreshToken: string | undefined
            }

            if (admin_refreshToken) {
                const query = require('../../APIs/user/_shared/repo/token.repository').default
                await query.deleteToken(admin_refreshToken)
            }

            // Clearing cookies
            response
                .clearCookie('admin_accessToken', {
                    path: '/v1',
                    sameSite: config.ENV === 'production' ? 'none' : 'lax',
                    httpOnly: true,
                    secure: config.ENV === 'production'
                })
                .clearCookie('admin_refreshToken', {
                    path: '/v1',
                    sameSite: config.ENV === 'production' ? 'none' : 'lax',
                    httpOnly: true,
                    secure: config.ENV === 'production'
                })

            httpResponse(response, request, 200, 'Logged out successfully', null)
        } catch (error) {
            httpError(next, error, request, 500)
        }
    })
}