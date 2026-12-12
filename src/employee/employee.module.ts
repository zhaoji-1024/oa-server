import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { EmployeeController } from './employee.controller'
import { EmployeeService } from './employee.service'
import { Employee } from './entities/employee.entity'

/**
 * 员工功能模块
 *
 * Nest 的模块（Module）是一个「功能边界」：
 * 里面声明的 controller 和 service 默认只在模块内部可用，
 * 其他模块想用 EmployeeService，必须由本模块 exports 出去。
 *
 * 这样一个模块的改动不会影响其他模块，是 Nest 分层设计的核心。
 */
@Module({
  imports: [
    /**
     * TypeOrmModule.forFeature([Employee])
     *
     * 作用：为 Employee 实体创建 Repository，并注册到当前模块的依赖容器里。
     * 只有注册过的实体，才能在 service 里用 @InjectRepository(Employee) 注入。
     *
     * 配合根模块的 autoLoadEntities: true，
     * 这里注册的实体会被自动加入数据库连接，不需要在根模块再列一遍。
     */
    TypeOrmModule.forFeature([Employee]),
  ],

  // 本模块对外提供的 HTTP 接口
  controllers: [EmployeeController],

  // 本模块内部的业务逻辑，可被本模块的 controller 注入
  providers: [EmployeeService],
})
export class EmployeeModule {}
