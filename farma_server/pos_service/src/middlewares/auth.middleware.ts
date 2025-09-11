import { Request, Response, NextFunction } from "express";
import { JwtToken as jwtToken } from "../utils/jwtToken";
import { responseHandler } from "../utils/responseHandler";

declare global {
  namespace Express {
    interface Request {
      decoded?: any; // Bisa diganti tipe spesifik jika kamu tahu struktur payload-nya
    }
  }
}

export const authMiddleware = {
  authJwt: (req: Request, res: Response, next: NextFunction) => {
    const authorization = req.headers.authorization || "";
    let token = authorization.replace("Basic ", "").replace("Bearer ", "");

    let decoded: any;
    try {
      decoded = jwtToken.verifyToken(token);
      // console.log("Decoded JWT:", decoded);
      if (!decoded) {
        return responseHandler.unauthorized({}, res, "JWT Missing or Invalid");
      }
      req.decoded = decoded;
      next();
    } catch (error) {
      console.error("JWT verification error:", error);
      //@ts-ignore
      return responseHandler.unauthorized({}, res, error.message);
    }
  },
};
