import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'

/**
 * 员工实体
 *
 * 实体（Entity）是「数据库表」在代码里的映射：
 * - @Entity('employee') 告诉 TypeORM 这个类对应 employee 表
 * - 每个属性对应表里的一列
 * - 属性名建议用驼峰（joinDate），列名用下划线（join_date）时用 name 显式指定
 *
 * 注意：本项目 synchronize 为 false，实体只负责「映射」，不会去改表结构。
 * 改表请直接写 SQL（或后续引入 migration）。
 */
@Entity('employee')
export class Employee {
  /**
   * 主键，自增
   *
   * 这里特意用 int 而不是 bigint：
   * TypeORM + MySQL 驱动会把 bigint 映射成 string，
   * 而前端类型定义的是 number，用 int 可以避免额外的类型转换。
   */
  @PrimaryGeneratedColumn({ type: 'int', unsigned: true })
  id: number

  @Column({ type: 'varchar', length: 32 })
  name: string

  /**
   * 性别，数据库是 ENUM('male','female')
   *
   * 用 TypeScript 的字符串字面量联合类型，可以让代码层面也限制取值范围，
   * 写错值时编译期就能发现。
   */
  @Column({ type: 'enum', enum: ['male', 'female'], default: 'male' })
  gender: 'male' | 'female'

  @Column({ type: 'varchar', length: 20 })
  phone: string

  /**
   * 邮箱可选，但数据库列是 NOT NULL，所以默认给空串。
   * 可选性由 DTO 的校验规则控制，而不是数据库。
   */
  @Column({ type: 'varchar', length: 128, default: '' })
  email: string

  @Column({ type: 'varchar', length: 32 })
  department: string

  @Column({ type: 'varchar', length: 64 })
  position: string

  /**
   * 在职状态：1 在职，0 离职
   *
   * 用 tinyint 而不是 boolean，是为了以后方便扩展更多状态。
   */
  @Column({ type: 'tinyint', default: 1 })
  status: number

  /**
   * 入职日期
   *
   * 数据库列名是 join_date，代码里用 joinDate，
   * 靠 name 做映射。少了这个 name，TypeORM 会去找 joinDate 列并报错。
   *
   * 类型声明为 string，因为连接配置里开启了 dateStrings，
   * 返回的是 'YYYY-MM-DD' 字符串而不是 Date 对象。
   */
  @Column({ name: 'join_date', type: 'date' })
  joinDate: string

  /**
   * 创建时间 / 更新时间
   *
   * 用 CreateDateColumn 和 UpdateDateColumn 后：
   * - 插入时自动填当前时间
   * - 更新时自动刷新 updated_at
   * 不需要在业务代码里手动赋值。
   */
  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date
}
