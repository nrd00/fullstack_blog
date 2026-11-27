
import type { Request, Response, NextFunction } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";

interface AuthTokenPayload extends JwtPayload {
  userId: string;
}

const getTokenFromRequest = (req: Request): string | null => {
  // 1. Check Authorization: Bearer <token>
  const authHeader = req.headers.authorization;

  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.split(" ")[1] || null;
  }

  // 2. Check cookies (if cookie-parser is configured)
  const cookies = req.cookies as Record<string, string> | undefined;

  if (cookies) {
    const cookieNames = ["token", "accessToken", "authToken", "jwt"];

    for (const name of cookieNames) {
      if (cookies[name]) {
        return cookies[name];
      }
    }
  }

  return null;
};

export const protect = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  try {
    const token = getTokenFromRequest(req);

    if (!token) {
      res.status(401).json({
        success: false,
        message: "Authentication required. Please log in.",
      });
      return;
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      res.status(500).json({
        success: false,
        message: "JWT_SECRET is not configured.",
      });
      return;
    }

    const decoded = jwt.verify(token, secret) as AuthTokenPayload;

    if (!decoded.userId) {
      res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
      return;
    }

    // Attach authenticated user's ID to the request
    req.authUserId = decoded.userId;

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Invalid or expired token. Please log in again.",
    });
  }
};

// Optional alias if you prefer calling it authenticate
export const authenticate = protect;
