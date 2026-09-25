import { ApplicationError } from '../../../../domain/errors/application-error'
import { IGetProduct } from '../../../../domain/use-cases/product/get-product'
import { ok } from '../../../helpers/http-response'
import { HttpRequest, HttpResponse } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class GetProductController implements HttpController {
  constructor(private readonly getProduct: IGetProduct) {}

  async handle(request: GetProductController.Request): Promise<HttpResponse<GetProductController.Response>> {
    const { id } = request.params

    const product = await this.getProduct.getProduct({ id })
    if (!product) {
      throw new ApplicationError('PRODUCT_NOT_FOUND', 'The product does not exist.')
    }

    return ok(product.toJson())
  }
}

export namespace GetProductController {
  export type Request = HttpRequest<{ id: string }>

  export type Response = {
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
