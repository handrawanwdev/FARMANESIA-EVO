import { AuthRepository } from "./auth.repository";

export class AuthService {
  private authRepository: AuthRepository;

  constructor() {
    this.authRepository = new AuthRepository();
  }

  async getUserByEmail(email: string) {
    const user = await this.authRepository.getUserByEmail(email);
    return user;
  }

  // Define service methods here
}
