import { ApplicationError } from '../../../../domain/errors/application-error'
import { IDeleteProduct } from '../../../../domain/use-cases/product/delete-product'
import { ok } from '../../../helpers/http-response'
import { HttpResponse, HttpRequest as Request } from '../../../protocols/http/http'
import { HttpController } from '../../../protocols/http/http-controller'

export class DeleteProductController implements HttpController {
  constructor(private readonly deleteProduct: IDeleteProduct) {}

  async handle(request: DeleteProductController.HttpRequest): Promise<HttpResponse<DeleteProductController.Response>> {
    const { id } = request.params

    const deleted = await this.deleteProduct.deleteProduct({ id })
    if (!deleted) {
      throw new ApplicationError('PRODUCT_NOT_FOUND', 'The product does not exist.')
    }

    return ok({ deleted: true })
  }
}

export namespace DeleteProductController {
  export type HttpRequest = Request<{ id: string }>

  export type Response = {
    deleted: true
  }
}
