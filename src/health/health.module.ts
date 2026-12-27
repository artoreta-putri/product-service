import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { HealthController } from './health.controller';

@Module({
    imports: [
        HttpModule.register({
            baseURL: 'http://localhost:3001',
            timeout: 5000,
            maxRedirects: 5,
        }),
    ],
    controllers: [HealthController],
})
export class HealthModule {}
