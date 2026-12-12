import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { EmployeeModule } from './employee/employee.module';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

/**
 * 根模块（AppModule）
 *
 * NestJS 的应用是一个模块树，这里是树的根。
 * 所有功能模块（EmployeeModule 等）都要在 imports 里注册，
 * 否则其中的 controller / service 不会被加载。
 */
@Module({
  imports: [
     // 作用：读取项目根目录的 .env 文件，把里面的键值注入到 process.env。
     // isGlobal: true 表示全局可用，其他模块不需要再重复 import 就能注入 ConfigService。
    ConfigModule.forRoot({ isGlobal: true }),

    /**
     * TypeOrmModule.forRootAsync(...)
     *
     * 作用：创建数据库连接池。整个应用只有一个连接，由 TypeORM 内部管理。
     *
     * 为什么用 forRootAsync 而不是 forRoot：
     * 因为连接参数依赖 ConfigService 读取 .env，必须等 ConfigModule 初始化完成后才能拿到值。
     * forRootAsync 允许我们用工厂函数延迟创建配置。
     */
    TypeOrmModule.forRootAsync({
      // 指定工厂函数需要注入哪些 provider，这里需要 ConfigService
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql',

        // config.get(键, 默认值)：读不到环境变量时使用默认值，避免本地启动失败
        host: config.get<string>('DB_HOST', '127.0.0.1'),
        // 端口必须转成 number，环境变量读出来永远是字符串
        port: Number(config.get('DB_PORT', 3306)),
        username: config.get<string>('DB_USERNAME', 'root'),
        password: config.get<string>('DB_PASSWORD', ''),
        database: config.get<string>('DB_DATABASE', 'oa-admin'),

        // 字符集要支持中文和 emoji
        charset: 'utf8mb4',
        // 时区设为东八区，保证 created_at 等时间字段符合本地时间
        timezone: '+08:00',

        // DATE 类型列直接返回 'YYYY-MM-DD' 字符串，而不是 Date 对象。
        // 否则 MySQL 的 DATE 会被转成带时区的 Date，序列化后可能差一天。
        dateStrings: true,

        // 自动加载所有通过 TypeOrmModule.forFeature([实体]) 注册的实体，
        // 这样不用在 entities 数组里手写一遍实体列表。
        autoLoadEntities: true,

        // 危险开关：true 时 TypeORM 会根据实体定义自动建表/改表。
        // 我们的表是手工建的，必须 false，否则可能被擅自改结构甚至删列。
        synchronize: false,

        // 开发期打印实际执行的 SQL，方便学习和排查；上线可关掉
        logging: process.env.NODE_ENV !== 'production',
      }),
    }),

    // 业务模块：员工管理
    EmployeeModule,
  ],

  controllers: [AppController],
  providers: [
    AppService,

    /**
     * 全局响应拦截器
     *
     * APP_INTERCEPTOR 是 Nest 提供的令牌，用它注册的拦截器会作用于所有路由。
     * 效果：controller 返回什么，最终都会被包装成 { code, message, data }。
     */
    { provide: APP_INTERCEPTOR, useClass: TransformInterceptor },
  ],
})
export class AppModule {}
