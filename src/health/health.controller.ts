import {
    Controller,
    Get,
    HttpStatus,
    HttpException,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Controller('health')
export class HealthController {
    constructor(private readonly httpService: HttpService) {}

    @Get()
    async checkHealth() {
        let userServiceStatus = 'UP';

        try {
            await firstValueFrom(
                this.httpService.get('/users/1'),
            );
        } catch (error) {
            userServiceStatus = 'DOWN';
        }

        const isHealthy = userServiceStatus === 'UP';

        const result = {
            status: isHealthy ? 'ok' : 'error',
            service: 'product-service',
            dependencies: {
                userService: userServiceStatus,
            },
            timestamp: new Date().toISOString(),
        };

        if (!isHealthy) {
            throw new HttpException(
                result,
                HttpStatus.SERVICE_UNAVAILABLE,
            );
        }

        return result;
    }
}
