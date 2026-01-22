import { User } from '../entities/user.entity';
import { BaseRepository } from './base.repository';

export class UserRepository extends BaseRepository<User> {
  constructor() {
    super(User);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.findOne({ email });
  }

  async emailExists(email: string): Promise<boolean> {
    return this.exists({ email });
  }
}
