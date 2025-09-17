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

  async findById(id: number) {
    try {
      let user = await this.userRepository.findById(id);
      return user ?? null; // Mengembalikan null jika tidak ada data
      
    } catch (error) {
      // Tangani error di sini
      console.error(`Error retrieving user with id ${id}:`, error);
      throw new Error('An error occurred while retrieving the user');
    }
  }

  async findByUsers(username: string, limit?: number) {
    try {
      return this.userRepository.findByUsers(username, limit);
    } catch (error) {
      // Tangani error di sini
      throw error;
    }
  }
}
