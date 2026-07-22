export class AppError extends Error{
    readonly statusCode: number;
    readonly code: string;
    readonly isOperational: boolean;

    constructor(statusCode: number, message: string, code = "ERROR", isOperational = true){
        super(message);
        this.name = "AppError";
        this.statusCode = statusCode;
        this.code = code;
        this.isOperational = isOperational;


        // Capture a clean stack trace that starts at the callsite, not inside this constructor 
        if(Error.captureStackTrace){
            Error.captureStackTrace(this, AppError);
        }
    }
}


export const Errors = {
    badRequest:(message: string, code = 'BAD_REQUEST') =>
        new AppError(400, message, code),

    unAuthorized:(message = 'Authebticated required', code = 'UNAUTHORIZED') =>
        new AppError(401, message, code),

    forbidden:(message = 'You do not have permission to do this', code = 'FORBIDDEN') =>
        new AppError(403, message, code),

    notFound:(message = 'Resource', code = 'NOT_FOUND') =>
        new AppError(404, message, code),

    conflict:(message: string, code = 'CONFLICT') =>
        new AppError(409, message, code),

    internal:(message ='An unexpected error occurred.', code = 'INTERN_ERROR') =>
        new AppError(500, message, code),

} as const;