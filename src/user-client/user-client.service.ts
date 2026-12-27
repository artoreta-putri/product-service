import {
    Injectable,
    Logger,
    HttpException,
    HttpStatus,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';

export interface UserData {
    id: number;
    name: string;
    email: string;
    role: string;
}

interface UserServiceResponse {
    statusCode: number;
    message: string;
    data: UserData;
    timestamp: string;
}

@Injectable()
export class UserClientService {
    private readonly logger = new Logger(UserClientService.name);

    // Cache sementara untuk menyimpan data pengguna
    private readonly userCache = new Map<number, UserData>();

    constructor(private readonly httpService: HttpService) {}

    async findUserById(userId: number): Promise<UserData | null> {
        try {
            this.logger.log(
                `Memanggil User Service untuk user ID: ${userId}`,
            );

            const response = await firstValueFrom(
                this.httpService.get<UserServiceResponse>(
                    `/users/${userId}`,
                ),
            );

            this.logger.log(
                `User Service merespons dengan status: ${response.status}`,
            );

            const user = response.data.data;

            // Simpan data pengguna ke cache
            this.userCache.set(userId, user);

            this.logger.log(
                `Data user ID ${userId} berhasil disimpan ke cache`,
            );

            return user;
        } catch (error) {
            const axiosError = error as AxiosError;

            // Jika pengguna tidak ditemukan, kembalikan null
            if (axiosError.response?.status === 404) {
                this.logger.warn(
                    `User dengan ID ${userId} tidak ditemukan`,
                );
                return null;
            }

            // Gunakan cache jika User Service mengalami gangguan
            const cachedUser = this.userCache.get(userId);

            if (cachedUser) {
                this.logger.warn(
                    `User Service tidak tersedia. Menggunakan data cache untuk user ID ${userId}`,
                );

                return cachedUser;
            }

            // Jika cache kosong, teruskan penanganan error
            if (axiosError.code === 'ECONNREFUSED') {
                this.logger.error(
                    'User Service tidak dapat dihubungi dan cache kosong',
                );

                throw new HttpException(
                    'User Service sedang tidak tersedia',
                    HttpStatus.SERVICE_UNAVAILABLE,
                );
            }

            if (axiosError.code === 'ECONNABORTED') {
                this.logger.error(
                    'Request ke User Service timeout dan cache kosong',
                );

                throw new HttpException(
                    'User Service timeout',
                    HttpStatus.GATEWAY_TIMEOUT,
                );
            }

            this.logger.error(
                `Error saat memanggil User Service: ${axiosError.message}`,
            );

            throw new HttpException(
                'Gagal berkomunikasi dengan User Service',
                HttpStatus.BAD_GATEWAY,
            );
        }
    }

    async validateUserExists(userId: number): Promise<boolean> {
        const user = await this.findUserById(userId);
        return user !== null;
    }
}

