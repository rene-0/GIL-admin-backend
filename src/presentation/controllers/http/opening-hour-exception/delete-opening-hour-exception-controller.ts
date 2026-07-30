import { Request } from "express"
import { IDeleteOpeningHourException } from "../../../../domain/use-cases/opening-hour-exception/delete-opening-hour-exception"
import { badRequest, notFound, ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"
import { ISchemaValidator } from "../../../validation/schema-validator"

export class DeleteOpeningHourExceptionController implements HttpController {
  constructor(
    private readonly deleteOpeningHourException: IDeleteOpeningHourException,
    private readonly validator: ISchemaValidator,
  ) {}

  async handle(request: DeleteOpeningHourExceptionController.HttpRequest): Promise<HttpResponse<DeleteOpeningHourExceptionController.Response>> {
    try {
      const { id } = request.params
      const { isValid, errors } = this.validator.validate({ id })
      if (!isValid) {
        return badRequest(errors)
      }

      const deleted = await this.deleteOpeningHourException.deleteOpeningHourException({ id: Number(id) })
      if (!deleted) {
        return notFound("OpeningHourException não encontrado.")
      }

      return ok({ deleted: true })
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace DeleteOpeningHourExceptionController {
  export type HttpRequest = Request<Params>

  type Params = {
    id: string
  }

  export type Response = {
    deleted: true
  }
}
