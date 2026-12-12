import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common'
import { Observable } from 'rxjs'
import { map } from 'rxjs/operators'

/**
 * 统一响应结构
 *
 * 前端 axios 的响应拦截器就是按这个结构判断的：
 * code === 0 表示业务成功，否则视为失败。
 */
export interface ApiResponse<T> {
  code: number
  message: string
  // 删除等操作没有业务数据，用 null 占位，保证字段始终存在
  data: T | null
}

/**
 * 响应拦截器
 *
 * Nest 的请求生命周期大致是：
 *   中间件 → 守卫 → 拦截器（请求阶段） → 管道 → controller → 拦截器（响应阶段） → 异常过滤器
 *
 * 这个拦截器工作在「响应阶段」：controller 返回的值会先进入 next.handle() 的流，
 * 我们在这里用 map 把它包装成统一结构，再发给客户端。
 */
@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, ApiResponse<T>>
{
  /**
   * @param _context 当前请求上下文（可从中拿到 request / response），这里用不到，下划线表示有意忽略
   * @param next     调用链，next.handle() 会执行后面的 controller 并返回 Observable
   */
  intercept(
    _context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiResponse<T>> {
    return next.handle().pipe(
      // map 是 RxJS 操作符，相当于对流的每个值做一次转换
      map((data) => ({
        code: 0,
        message: 'ok',
        // controller 返回 undefined（如删除接口）时统一转成 null
        data: data ?? null,
      })),
    )
  }
}
