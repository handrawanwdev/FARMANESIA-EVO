import { AuthService } from "./auth.service";
import { Request, Response } from "express";
import { responseHandler as ResponseHandler } from "../../utils/responseHandler";

import { JwtToken } from "../../utils/jwtToken";
import { hashPass, checkPass } from "../../utils/hashing";

export class AuthController {
  private authService: AuthService;

  constructor() {
    this.authService = new AuthService();
  }

  async login(req: Request, res: Response) {
    try {
      const { username, password } = req.body;
      const user = await this.authService.getUserByUsername(username);

      // Check if user exists
      if (!user) {
        return ResponseHandler.error(null, res, "Invalid username or password");
      }

      // Assuming you have a method to validate the password
      if (!checkPass(password, user.password)) {
        return ResponseHandler.unauthorized(null, res, "Invalid username or password");
      }

      // Generate a JWT token
      const token = JwtToken.generateToken(
        { id: user.id, username: user.username },
        "1d"
      );

      return ResponseHandler.ok(
        {
          payload: {
            id: user.id,
            username: user.username,
          },
          token,
        },
        res
      );
    } catch (error) {
      console.error("Error fetching user by email:", error);
      return ResponseHandler.error({}, res);
    }
  }

  // Define controller methods here
}
