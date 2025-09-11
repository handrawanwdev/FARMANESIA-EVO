import jwt, { SignOptions, JwtPayload } from 'jsonwebtoken';

export class JwtToken {
  private static readonly secret: string = process.env.SECRET_JWT || 'RahasiaDong!=112';

  /**
   * Generate JWT Token
   * @param payload Payload to encode (recommended: object)
   * @param expiresIn Expiry time (e.g., '1d', '2h', '30m', or in seconds: 3600)
   * @returns JWT string
   */
  public static generateToken(payload: object, expiresIn: string | number): string {
    const options: SignOptions = {
      expiresIn: '1d', // Default expiry time
      algorithm: 'HS256',
    };
    return jwt.sign(payload, this.secret, options);
  }

  /**
   * Verify JWT Token
   * @param token JWT string
   * @returns Decoded payload or null if verification fails
   */

  public static verifyToken(token: string): JwtPayload | null {
    try {
      return jwt.verify(token, this.secret) as JwtPayload;
    } catch (error) {
      console.error('JWT verification error:', error);
      return null;
    }
  }
}
