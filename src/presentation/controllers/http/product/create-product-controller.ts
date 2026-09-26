import { ICreateProduct } from '../../../../domain/use-cases/product/create-product'
import { ok } from '../../../helpers/http-response'
import { HttpResponse, HttpRequest as Request } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class CreateProductController implements HttpController {
  constructor(private readonly createProduct: ICreateProduct) {}

  async handle(request: CreateProductController.HttpRequest): Promise<HttpResponse<CreateProductController.Response>> {
    const { name, price, ingredientIds, active } = request.body

    const product = await this.createProduct.createProduct({ name, price, ingredientIds, active })
    return ok(product.toJson())
  }
}

export namespace CreateProductController {
  export type HttpRequest = Request<any, any, Body>

  type Body = {
    name: string
    price: number
    active?: boolean
    ingredientIds: string[]
  }

  export type Response = {
    id: string
    name: string
    price: number
    active: boolean
    createdAt: string
    updatedAt: string
  }
}
