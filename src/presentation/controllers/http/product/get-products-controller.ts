import { IGetProducts } from "../../../../domain/use-cases/product/get-products"
import { ok } from "../../../helpers/http-response"
import { HttpRequest as Request, HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class GetProductsController implements HttpController {
  constructor(
    private readonly getProducts: IGetProducts,
  ) {}

  async handle(request: GetProductsController.HttpRequest): Promise<HttpResponse<GetProductsController.Response>> {
    const value = request.validated!

    const { offset, limit, name, ids, active } = value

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
  export type HttpRequest = Request<any, any, any, { offset?: string; limit?: string; name?: string; ids?: string[]; active?: string }>

  export type Response = {
    data: ProductJson[]
    pagination: {
      total: number
      offset: number
      limit: number
      pages: number
    }
  }

  type ProductJson = {
    id: string
    name: string
    price: number
    active: boolean
    ingredients: Ingredient[]
    createdAt: string
    updatedAt: string
  }

  type Ingredient = {
    id: string
    name: string
    createdAt: string
    updatedAt: string
  }
}
