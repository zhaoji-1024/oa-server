import { Injectable, NotFoundException } from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { CreateEmployeeDto } from './dto/create-employee.dto'
import { QueryEmployeeDto } from './dto/query-employee.dto'
import { UpdateEmployeeDto } from './dto/update-employee.dto'
import { Employee } from './entities/employee.entity'

/**
 * 员工业务逻辑层
 *
 * Service 只负责「怎么处理数据」，不关心 HTTP。
 * 好处：controller 保持很薄，业务代码可以被其他模块复用，也更容易写单元测试。
 */
@Injectable()
export class EmployeeService {
  /**
   * 依赖注入 Repository
   *
   * @InjectRepository(Employee) 会拿到 Employee 对应的 Repository 实例，
   * 它相当于「针对这张表的操作入口」，内置 find、save、delete 等方法。
   *
   * 能注入的前提：EmployeeModule 里用 TypeOrmModule.forFeature([Employee]) 注册过。
   */
  constructor(
    @InjectRepository(Employee)
    private readonly repo: Repository<Employee>,
  ) {}

  /**
   * 分页查询（支持关键字、部门、状态筛选）
   *
   * 返回 { list, total }，正好对应前端的 PageResult<Employee>。
   */
  async findAll(query: QueryEmployeeDto) {
    const { keyword, department, status, page, pageSize } = query

    /**
     * QueryBuilder 用于「动态拼 SQL」。
     *
     * 相比 find({ where }) 的好处是：条件可以按需追加，
     * 不需要为了「某个筛选可能不存在」而写一堆分支对象。
     *
     * 参数 'e' 是表别名，后面的 e.name 都基于它。
     */
    const qb = this.repo.createQueryBuilder('e')

    // 动态拼条件：有值才加 WHERE
    if (keyword) {
      /**
       * 用 :kw 占位符传参，而不是把关键字拼进字符串。
       * 这是防止 SQL 注入的关键：参数会被驱动安全转义。
       */
      qb.andWhere('(e.name LIKE :kw OR e.phone LIKE :kw)', { kw: `%${keyword}%` })
    }
    if (department) {
      qb.andWhere('e.department = :department', { department })
    }
    /**
     * 注意这里是 status !== undefined，而不是 if (status)。
     * 因为 status 可以是 0（离职），而 0 在 JavaScript 里是假值，
     * 用 if (status) 会把「筛选离职」这个条件直接跳过。
     */
    if (status !== undefined) {
      qb.andWhere('e.status = :status', { status })
    }

    /**
     * 排序 + 分页
     *
     * skip = (页码 - 1) * 每页条数，是 SQL OFFSET 的语义。
     * take 对应 LIMIT。
     */
    qb.orderBy('e.id', 'DESC')
      .skip((page - 1) * pageSize)
      .take(pageSize)

    /**
     * getManyAndCount 会执行两条 SQL：
     * 1. 带 LIMIT 的查询，拿到当前页数据
     * 2. COUNT 查询，拿到符合条件的总数
     *
     * 返回值是 [数据数组, 总数]，用数组解构接收。
     */
    const [list, total] = await qb.getManyAndCount()
    return { list, total }
  }

  /**
   * 新增员工
   */
  async create(dto: CreateEmployeeDto) {
    /**
     * repo.create 只是「根据 DTO 构造实体对象」，不会访问数据库。
     * 真正写库的是 save。
     *
     * email 在 DTO 里可选，但数据库列是 NOT NULL，
     * 所以这里兜底成空串，避免插入报错。
     */
    const entity = this.repo.create({ ...dto, email: dto.email ?? '' })
    return this.repo.save(entity)
  }

  /**
   * 修改员工
   *
   * 流程：先按 id 查出实体 → 用新字段覆盖 → 保存。
   * 如果直接用 update({ id }, dto)，updated_at 的自动维护等行为会不一致，
   * 先查再存更容易理解和扩展。
   */
  async update(id: number, dto: UpdateEmployeeDto) {
    // findOne 在找不到时会抛 NotFoundException，这里不用重复判断
    const entity = await this.findOne(id)

    /**
     * Object.assign 只覆盖 dto 里实际存在的字段，
     * 未传的字段会保留原值 —— 这正是 PartialType 想要的效果。
     */
    Object.assign(entity, dto)
    return this.repo.save(entity)
  }

  /**
   * 删除员工
   *
   * 这里用的是物理删除。如果以后要做「离职不删库」，
   * 可以改成软删除（加 deleted_at 字段 + @DeleteDateColumn）。
   */
  async remove(id: number) {
    const result = await this.repo.delete(id)

    /**
     * delete 不会在「没删到任何行」时报错，而是返回 affected: 0。
     * 所以要自己判断，把这种情况转成 404，前端才能拿到明确提示。
     */
    if (!result.affected) {
      throw new NotFoundException('员工不存在')
    }
    return null
  }

  /**
   * 按 id 查单个员工
   *
   * 被 update 复用，所以单独抽出来。
   * NotFoundException 会被 Nest 的异常层捕获，最终返回 HTTP 404。
   */
  async findOne(id: number) {
    const entity = await this.repo.findOneBy({ id })
    if (!entity) {
      throw new NotFoundException('员工不存在')
    }
    return entity
  }
}
