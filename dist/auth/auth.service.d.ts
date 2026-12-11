import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import { User } from '../users/user.schema';
import { RegisterDto } from './dto';
export declare class AuthService {
    private readonly users;
    private readonly jwt;
    constructor(users: Model<User>, jwt: JwtService);
    register(dto: RegisterDto): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string;
        };
    }>;
    login(email: string, password: string): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string;
        };
    }>;
    private issue;
}
