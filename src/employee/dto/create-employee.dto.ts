import { IsEmail, IsIn, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator'

/**
 * 新增员工的请求体 DTO
 *
 * 对应 POST /api/employees 的 JSON body。
 * 校验失败时，Nest 会自动返回 400，并把 message 数组带给前端。
 *
 * 注意：这里不包含 id、createdAt、updatedAt，
 * 因为这些字段由数据库生成，不应该由客户端传入。
 */
export class CreateEmployeeDto {
  /**
   * @IsString()   必须是字符串
   * @IsNotEmpty() 不能是空串，避免前端传 ''
   * @MaxLength()  长度限制，和数据库 varchar(32) 保持一致
   *
   * 三者是「与」的关系，全部满足才通过。
   */
  @IsString()
  @IsNotEmpty({ message: '姓名不能为空' })
  @MaxLength(32)
  name: string

  /**
   * @IsIn 限定枚举值，避免出现 'MALE'、'1' 这类脏数据。
   * 这里不写 message，默认提示信息是英文，够用。
   */
  @IsIn(['male', 'female'])
  gender: 'male' | 'female'

  /**
   * 手机号用正则校验，比单纯 IsString 更严格。
   * ^1[3-9]\d{9}$ 表示：1 开头，第二位 3-9，后面 9 位数字，共 11 位。
   */
  @Matches(/^1[3-9]\d{9}$/, { message: '手机号格式不正确' })
  phone: string

  /**
   * 邮箱是可选的
   *
   * @IsOptional 必须写在最上面，它会让后面的校验在「值为空」时直接跳过。
   * 如果顺序写反，空值也会被 IsEmail 拦住。
   */
  @IsOptional()
  @IsEmail({}, { message: '邮箱格式不正确' })
  email?: string

  @IsString()
  @IsNotEmpty({ message: '部门不能为空' })
  department: string

  @IsString()
  @IsNotEmpty({ message: '职位不能为空' })
  position: string

  /** 状态：1 在职，0 离职 */
  @IsIn([0, 1])
  status: number

  /**
   * 入职日期必须是 YYYY-MM-DD
   *
   * 前端 el-date-picker 设置了 value-format="YYYY-MM-DD"，
   * 所以传过来就是这个格式，这里只做格式校验，不做日期合法性校验。
   */
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: '入职日期格式应为 YYYY-MM-DD' })
  joinDate: string
}
