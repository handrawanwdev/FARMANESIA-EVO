import { Request, Response, NextFunction } from "express";

export interface UserPayload {
  id: string;
  role: string;
  permissions?: string[];
}

export interface AuthenticatedRequest extends Request {
  user?: UserPayload;
}

export function checkRole(allowedRoles: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const user = req.user as UserPayload;

    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!allowedRoles.includes(user.role)) {
      return res.status(403).json({ message: "Forbidden: insufficient role" });
    }

    next();
  };
}

export function checkPermission(requiredPermissions: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const user = req.user as UserPayload;

    if (!user) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const hasPermission = requiredPermissions.every((perm) =>
      user.permissions?.includes(perm)
    );

    if (!hasPermission) {
      return res.status(403).json({ message: "Forbidden: insufficient permissions" });
    }

    next();
  };
}
