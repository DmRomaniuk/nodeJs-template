import { UserRepository } from '../repositories/user.repository';
import { CreateUserDto, UpdateUserDto } from '../schemas/user.schema';
import { User } from '../entities/user.entity';
import { HttpError } from '../utils/httpError';

export class UserService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async getAllUsers(): Promise<User[]> {
    return this.userRepository.findAll();
  }

  async getUserById(id: string): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new HttpError(404, 'User not found');
    }
    return user;
  }

  async createUser(userData: CreateUserDto): Promise<User> {
    const existingUser = await this.userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new HttpError(400, 'User with this email already exists');
    }
    return this.userRepository.create(userData);
  }

  async updateUser(id: string, userData: UpdateUserDto): Promise<User> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new HttpError(404, 'User not found');
    }

    if (userData.email && userData.email !== user.email) {
      const existingUser = await this.userRepository.findByEmail(userData.email);
      if (existingUser) {
        throw new HttpError(400, 'User with this email already exists');
      }
    }

    const updatedUser = await this.userRepository.update(id, userData);
    if (!updatedUser) {
      throw new HttpError(500, 'Failed to update user');
    }
    return updatedUser;
  }

  async deleteUser(id: string): Promise<void> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new HttpError(404, 'User not found');
    }

    const deleted = await this.userRepository.delete(id);
    if (!deleted) {
      throw new HttpError(500, 'Failed to delete user');
    }
  }
}
