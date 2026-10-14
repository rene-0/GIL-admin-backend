import { Product } from '../../../../domain/models/entities/Product'
import { ICreateProduct } from '../../../../domain/use-cases/product/create-product'
import { ok } from '../../../helpers/http-response'
import { HttpResponse, HttpRequest as Request } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class CreateProductController implements HttpController {
  constructor(private readonly createProduct: ICreateProduct) {}

  async handle(request: CreateProductController.HttpRequest): Promise<HttpResponse<CreateProductController.Response>> {
    const { name, price, type, stockItemId, recipe, active } = request.body
    const product = await this.createProduct.createProduct({ name, price, type, stockItemId, recipe, active })
    return ok(product.toJson())
  }
}

export namespace CreateProductController {
  export type HttpRequest = Request<any, any, ICreateProduct.Request>
  export type Response = ReturnType<Product['toJson']>
}
