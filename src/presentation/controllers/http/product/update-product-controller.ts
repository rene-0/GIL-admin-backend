import { ApplicationError } from '../../../../domain/errors/application-error'
import { Product } from '../../../../domain/models/entities/Product'
import { IUpdateProduct } from '../../../../domain/use-cases/product/update-product'
import { ok } from '../../../helpers/http-response'
import { HttpRequest, HttpResponse } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class UpdateProductController implements HttpController {
  constructor(private readonly updateProduct: IUpdateProduct) {}

  async handle(request: UpdateProductController.Request): Promise<HttpResponse<UpdateProductController.Response>> {
    const { id } = request.params
    const { name, price, type, stockItemId, recipe, active } = request.body
    const product = await this.updateProduct.updateProduct({ id, name, price, type, stockItemId, recipe, active })
    if (!product) {
      throw new ApplicationError('PRODUCT_NOT_FOUND', 'O produto não existe.')
    }
    return ok(product.toJson())
  }
}

export namespace UpdateProductController {
  export type Request = HttpRequest<{ id: string }, any, Omit<IUpdateProduct.Request, 'id'>>
  export type Response = ReturnType<Product['toJson']>
}
