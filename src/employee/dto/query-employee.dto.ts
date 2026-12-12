import { Type } from 'class-transformer'
import { IsIn, IsInt, IsOptional, IsString, Min } from 'class-validator'

/**
 * 列表查询参数 DTO
 *
 * DTO（Data Transfer Object）用来描述「接口接收的数据长什么样」。
 * 配上 class-validator 装饰器后，只要在 main.ts 注册了 ValidationPipe，
 * 参数就会在进入 controller 之前被自动转换和校验。
 *
 * 这个 DTO 对应 GET /api/employees?keyword=张三&page=1&pageSize=10
 * 注意：query string 里的值永远是字符串，所以数字字段需要 @Type 转换。
 */
export class QueryEmployeeDto {
  /**
   * 关键字，匹配姓名或手机号
   *
   * @IsOptional() 表示可以不传；
   * 不写 IsOptional 的字段都是必填的。
   */
  @IsOptional()
  @IsString()
  keyword?: string

  /** 部门名称，精确匹配 */
  @IsOptional()
  @IsString()
  department?: string

  /**
   * 在职状态，只允许 0 或 1
   *
   * @Type(() => Number) 会把字符串 '1' 转成数字 1，
   * 否则 IsIn([0, 1]) 会因为拿到的是字符串 '1' 而校验失败。
   *
   * message 用于自定义错误提示，方便前端直接展示。
   */
  @IsOptional()
  @Type(() => Number)
  @IsIn([0, 1], { message: 'status 只能是 0 或 1' })
  status?: number

  /**
   * 页码，从 1 开始
   *
   * 这里直接给了默认值 1：前端不传时也能正常分页，
   * 并且因为 transform 开启，默认值会正常参与后续计算。
   */
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1

  /** 每页条数 */
  @Type(() => Number)
  @IsInt()
  @Min(1)
  pageSize: number = 10
}
