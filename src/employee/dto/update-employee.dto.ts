import { PartialType } from '@nestjs/mapped-types'
import { CreateEmployeeDto } from './create-employee.dto'

/**
 * 修改员工的请求体 DTO
 *
 * PartialType 的作用：把 CreateEmployeeDto 的所有字段变成可选，
 * 同时保留原有的校验规则（比如手机号正则、邮箱格式）。
 *
 * 为什么要这样做：
 * 修改接口通常只传需要变更的字段，而不是把整个对象都传一遍。
 * 如果直接复用 CreateEmployeeDto，所有字段都会变成必填，前端改一个职位就得传全部字段。
 *
 * 最终等价于：
 *   name?: string
 *   gender?: 'male' | 'female'
 *   phone?: string
 *   ...
 */
export class UpdateEmployeeDto extends PartialType(CreateEmployeeDto) {}
