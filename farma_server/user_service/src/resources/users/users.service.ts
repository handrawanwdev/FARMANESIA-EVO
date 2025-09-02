import { UserRepository } from './users.repository';

export class UsersService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async findAll(page: number, limit: number) {
    try {
      // Contoh data dummy, ganti sesuai logika asli
      let users = await this.userRepository.findAll(page, limit);
      return users ?? []; // Mengembalikan array kosong jika tidak ada data
      
    } catch (error) {
      // Tangani error di sini
      console.error('Error retrieving users:', error);
      throw new Error('An error occurred while retrieving users');
    }
  }
}
