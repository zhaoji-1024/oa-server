import { ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'

/**
 * 应用入口
 *
 * bootstrap 是整个后端的启动函数：创建应用实例 → 安装全局配置 → 监听端口。
 */
async function bootstrap() {
  // NestFactory.create 会根据 AppModule 的模块树，实例化所有 controller / service，并建立数据库连接
  const app = await NestFactory.create(AppModule)

  /**
   * 全局路由前缀
   *
   * 设置后，@Controller('employees') 的最终地址会变成 /api/employees。
   * 这样做的好处：
   * 1. 前端 baseURL 统一写 '/api'
   * 2. 线上 Nginx 可以用 location /api/ 把请求反向代理到后端，静态资源和接口天然分开
   */
  app.setGlobalPrefix('api')

  /**
   * 全局参数校验管道
   *
   * 管道（Pipe）在「路由处理函数执行之前」运行，负责转换和校验参数。
   * 这里注册后，带 class-validator 装饰器的 DTO 会自动生效。
   */
  app.useGlobalPipes(
    new ValidationPipe({
      // 只保留 DTO 中声明过的字段，多余字段直接丢弃，防止传入脏数据
      whitelist: true,

      // 自动把普通对象转换成 DTO 类的实例，否则装饰器拿不到元数据
      transform: true,

      // 允许隐式类型转换：比如 query 里的 page=1（字符串）自动转为数字
      transformOptions: { enableImplicitConversion: true },
    }),
  )

  // 监听端口，优先读环境变量 PORT，没有则用 3000
  await app.listen(process.env.PORT ?? 3000)
}

// 启动应用。这里不 await 是因为没有后续逻辑需要等待
bootstrap()
