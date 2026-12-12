import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common'
import { CreateEmployeeDto } from './dto/create-employee.dto'
import { QueryEmployeeDto } from './dto/query-employee.dto'
import { UpdateEmployeeDto } from './dto/update-employee.dto'
import { EmployeeService } from './employee.service'

/**
 * 员工接口控制器
 *
 * Controller 的职责很单一：接收请求 → 调用 service → 返回结果。
 * 不写业务逻辑，也不直接操作数据库。
 *
 * 路由前缀说明：
 * - @Controller('employees') 定义基础路径 /employees
 * - main.ts 里 setGlobalPrefix('api') 会再拼上 /api
 * - 最终地址：/api/employees
 */
@Controller('employees')
export class EmployeeController {
  /**
   * 注入 EmployeeService
   *
   * 这里没有写 @Inject，是因为 EmployeeService 在 EmployeeModule 的 providers 里注册过，
   * Nest 会根据构造函数的类型自动完成注入（依赖注入）。
   */
  constructor(private readonly employeeService: EmployeeService) {}

  /**
   * GET /api/employees
   *
   * @Query() 会把 URL 上的查询参数（?page=1&pageSize=10）整体映射成 DTO 对象。
   * 配合全局 ValidationPipe，参数会自动转换类型并校验。
   */
  @Get()
  findAll(@Query() query: QueryEmployeeDto) {
    // 直接返回 service 的结果，最终会被全局拦截器包装成 { code, message, data }
    return this.employeeService.findAll(query)
  }

  /**
   * POST /api/employees
   *
   * @Body() 取请求体 JSON，并映射成 CreateEmployeeDto。
   * 校验规则写在 DTO 的装饰器上，controller 这里保持干净。
   */
  @Post()
  create(@Body() dto: CreateEmployeeDto) {
    return this.employeeService.create(dto)
  }

  /**
   * PUT /api/employees/:id
   *
   * @Param('id', ParseIntPipe) 两个作用：
   * 1. 取出路径参数 id
   * 2. ParseIntPipe 把字符串 '3' 转成数字 3；转不了会直接返回 400，
   *    避免把 'abc' 这样的值传到数据库层
   *
   * :id 是路径占位符，实际请求 /api/employees/3 时 id 就是 3。
   */
  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEmployeeDto,
  ) {
    return this.employeeService.update(id, dto)
  }

  /**
   * DELETE /api/employees/:id
   *
   * 删除成功时 service 返回 null，
   * 拦截器会把它包装成 { code: 0, message: 'ok', data: null }。
   */
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.employeeService.remove(id)
  }
}
