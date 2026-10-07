import { Product } from '../../../../domain/models/entities/Product'
import { IGetProducts } from '../../../../domain/use-cases/product/get-products'
import { ok } from '../../../helpers/http-response'
import { HttpResponse, HttpRequest as Request } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class GetProductsController implements HttpController {
  constructor(private readonly getProducts: IGetProducts) {}

  async handle(request: GetProductsController.HttpRequest): Promise<HttpResponse<GetProductsController.Response>> {
    const { offset, limit, name, ids, active } = request.validated!
    const result = await this.getProducts.getProducts({ offset, limit, name, ids, active })
    return ok({
      data: result.data.map((product) => product.toJson()),
      pagination: {
        total: result.total,
        offset,
        limit,
        pages: Math.ceil(result.total / limit),
      },
    })
  }
}

export namespace GetProductsController {
  export type HttpRequest = Request<any, any, any, Query>

  type Query = {
    offset?: string
    limit?: string
    name?: string
    ids?: string[]
    active?: string
  }

  export type Response = {
    data: Array<ReturnType<Product['toJson']>>
    pagination: {
      total: number
      offset: number
      limit: number
      pages: number
    }
  }
}
