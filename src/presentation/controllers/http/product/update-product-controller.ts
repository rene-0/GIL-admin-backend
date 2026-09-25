import { ApplicationError } from '../../../../domain/errors/application-error'
import { IUpdateProduct } from '../../../../domain/use-cases/product/update-product'
import { ok } from '../../../helpers/http-response'
import { HttpRequest, HttpResponse } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class UpdateProductController implements HttpController {
  constructor(private readonly updateProduct: IUpdateProduct) {}

  async handle(request: UpdateProductController.Request): Promise<HttpResponse<UpdateProductController.Response>> {
    const { id } = request.params
    const { name, price, ingredientIds, active } = request.body

    const product = await this.updateProduct.updateProduct({ id, name, price, ingredientIds, active })
    if (!product) {
      throw new ApplicationError('PRODUCT_NOT_FOUND', 'The product does not exist.')
    }

    return ok(product.toJson())
  }
}

export namespace UpdateProductController {
  export type Request = HttpRequest<{ id: string }, any, Body>

  type Body = {
    name?: string
    price?: number
    active?: boolean
    ingredientIds?: string[]
  }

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
