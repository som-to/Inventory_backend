import type { Request, Response, NextFunction } from 'express';
import { AppError } from '../lib/AppError';

// ==================== NOT FOUND HANDLER ====================
// Catches any request that didn't match a registered route.
// Mount this AFTER all routes in index.ts.
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    status: 'error',
    code: 'NOT_FOUND',
    message: `Route ${req.method} ${req.originalUrl} not found.`,
  });
}

// ==================== GLOBAL ERROR HANDLER ====================
// Express recognises a 4-argument function as an error handler.
// Mount this as the very last middleware in index.ts.
export function globalErrorHandler(
  err: unknown,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  // ---- Operational errors (AppError) ----
  // These are expected errors we threw on purpose (validation, not found, etc.)
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      status: 'error',
      code: err.code,
      message: err.message,
    });
    return;
  }

  // ---- Database / Drizzle errors ----
  // PostgreSQL driver errors have a `code` property (e.g. '23505' = unique violation)
  if (isPostgresError(err)) {
    const { statusCode, code, message } = mapPostgresError(err);
    res.status(statusCode).json({ status: 'error', code, message });
    return;
  }

  // ---- JWT errors ----
  if (err instanceof Error && err.name === 'TokenExpiredError') {
    res.status(401).json({
      status: 'error',
      code: 'TOKEN_EXPIRED',
      message: 'Access token has expired. Please refresh your token.',
    });
    return;
  }
  if (err instanceof Error && err.name === 'JsonWebTokenError') {
    res.status(401).json({
      status: 'error',
      code: 'INVALID_TOKEN',
      message: 'Invalid token.',
    });
    return;
  }

  // ---- Express body-parser errors (malformed JSON) ----
  if (err instanceof SyntaxError && 'body' in err) {
    res.status(400).json({
      status: 'error',
      code: 'INVALID_JSON',
      message: 'Request body contains invalid JSON.',
    });
    return;
  }

  // ---- Unknown / programming errors ----
  // Log the full error so we can debug it, but send a safe generic message to the client
  console.error('[Unhandled Error]', {
    method: req.method,
    url: req.originalUrl,
    error: err,
  });

  res.status(500).json({
    status: 'error',
    code: 'INTERNAL_ERROR',
    message: 'An unexpected error occurred. Please try again later.',
  });
}

// ==================== POSTGRES ERROR MAPPING ====================
interface PostgresError {
  code: string;
  detail?: string;
  constraint?: string;
}

function isPostgresError(err: unknown): err is PostgresError {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    typeof (err as Record<string, unknown>).code === 'string' &&
    // PG error codes are 5-character strings like '23505'
    /^[0-9A-Z]{5}$/.test((err as Record<string, unknown>).code as string)
  );
}

function mapPostgresError(err: PostgresError): {
  statusCode: number;
  code: string;
  message: string;
} {
  switch (err.code) {
    // Unique constraint violation
    case '23505':
      return {
        statusCode: 409,
        code: 'DUPLICATE_ENTRY',
        message: buildUniqueMessage(err.detail),
      };
    // Foreign key violation
    case '23503':
      return {
        statusCode: 409,
        code: 'FOREIGN_KEY_VIOLATION',
        message: buildForeignKeyMessage(err.detail),
      };
    // Not null violation
    case '23502':
      return {
        statusCode: 400,
        code: 'NULL_VALUE',
        message: 'A required field is missing.',
      };
    // Check constraint violation
    case '23514':
      return {
        statusCode: 400,
        code: 'CHECK_VIOLATION',
        message: 'A value failed a database constraint check.',
      };
    // Restrict delete violation (e.g. deleting a product that is in an order)
    case '23001':
      return {
        statusCode: 409,
        code: 'RESTRICT_VIOLATION',
        message: 'This record cannot be deleted because it is referenced by another record.',
      };
    // Connection issues
    case '08000':
    case '08006':
    case '57P03':
      return {
        statusCode: 503,
        code: 'DB_UNAVAILABLE',
        message: 'Database is temporarily unavailable. Please try again.',
      };
    default:
      console.error('[Postgres Error]', err);
      return {
        statusCode: 500,
        code: 'DB_ERROR',
        message: 'A database error occurred.',
      };
  }
}

// Extract a readable field name from Postgres detail strings like:
// "Key (email)=(test@test.com) already exists."
function buildUniqueMessage(detail?: string): string {
  if (!detail) return 'A record with that value already exists.';
  const match = /Key \((.+?)\)=/.exec(detail);
  const field = match?.[1] ?? 'field';
  return `A record with that ${field} already exists.`;
}

// "Key (product_id)=(99) is not present in table \"products\"."
function buildForeignKeyMessage(detail?: string): string {
  if (!detail) return 'A referenced record does not exist.';
  const match = /Key \((.+?)\)=/.exec(detail);
  const field = match?.[1] ?? 'reference';
  return `The referenced ${field} does not exist.`;
}

