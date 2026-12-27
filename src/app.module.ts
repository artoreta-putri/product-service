import { Module } from '@nestjs/common';
import { ProductsModule } from './products/products.module';
import { UserClientModule } from './user-client/user-client.module';
import { HealthModule } from './health/health.module';

@Module({
    imports: [
        ProductsModule,
        UserClientModule,
        HealthModule,
    ],
})
export class AppModule {}

