import { AuthRepository } from "./auth.repository";

export class AuthService {
  private authRepository: AuthRepository;

  constructor() {
    this.authRepository = new AuthRepository();
  }

  async getUserByUsername(email: string) {
    const user = await this.authRepository.getUserByUsername(email);
    return user;
  }

  // Define service methods here
}
