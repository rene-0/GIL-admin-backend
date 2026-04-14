import { Request } from "express"
import { IGetProduct } from "../../../../domain/use-cases/product/get-product"
import { notFound, ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class GetProductController implements HttpController {
  constructor(private readonly getProduct: IGetProduct) {}

  async handle(request: GetProductController.HttpRequest): Promise<HttpResponse<GetProductController.Response>> {
    try {
      const { id } = request.params

      const product = await this.getProduct.getProduct({ id })
      if (!product) {
        return notFound("Produto não encontrado.")
      }

      return ok(product.toJson())
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace GetProductController {
  export type HttpRequest = Request<{ id: string }>

  export type Response = {
    id: string
    name: string
    price: number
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
