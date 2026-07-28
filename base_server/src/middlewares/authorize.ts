import { NextFunction, Request, Response } from 'express'
import { EUserRoles } from '../constant/users'
import httpError from '../handlers/errorHandler/httpError'
import responseMessage from '../constant/responseMessage'

export const authorize = (...allowedRoles: EUserRoles[]) => {
    return (request: Request, _response: Response, next: NextFunction) => {
        const req = request as any

        if (!req.authenticatedUser) {
            return httpError(next, new Error(responseMessage.UNAUTHORIZED), request, 401)
        }

        const userRole = req.authenticatedUser.role as EUserRoles

        if (!allowedRoles.includes(userRole)) {
            return httpError(next, new Error(responseMessage.FORBIDDEN), request, 403)
        }

        return next()
    }
}