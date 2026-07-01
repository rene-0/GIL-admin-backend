import { Request } from "express"
import { IGetProducts } from "../../../../domain/use-cases/product/get-products"
import { badRequest, ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"
import { ISchemaValidator } from "../../../validation/schema-validator"

export class GetProductsController implements HttpController {
  constructor(
    private readonly getProducts: IGetProducts,
    private readonly validator: ISchemaValidator,
  ) {}

  async handle(request: GetProductsController.HttpRequest): Promise<HttpResponse<GetProductsController.Response>> {
    try {
      const { isValid, errors, value } = this.validator.validate(request.query)
      if (!isValid) {
        return badRequest(errors)
      }

      const { offset, limit, name, ids } = value

      const result = await this.getProducts.getProducts({ offset, limit, name, ids })
      return ok({
        data: result.data.map((product) => product.toJson()),
        pagination: {
          total: result.total,
          offset,
          limit,
          pages: Math.ceil(result.total / limit),
        },
      })
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace GetProductsController {
  export type HttpRequest = Request<any, any, any, { offset?: string; limit?: string; name?: string; ids?: string[] }>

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
