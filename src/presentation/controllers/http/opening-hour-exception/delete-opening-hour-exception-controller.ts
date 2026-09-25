import { IDeleteOpeningHourException } from "../../../../domain/use-cases/opening-hour-exception/delete-opening-hour-exception"
import { ApplicationError } from '../../../../domain/errors/application-error'
import { ok } from "../../../helpers/http-response"
import { HttpRequest as Request, HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class DeleteOpeningHourExceptionController implements HttpController {
  constructor(
    private readonly deleteOpeningHourException: IDeleteOpeningHourException,
  ) {}

  async handle(request: DeleteOpeningHourExceptionController.HttpRequest): Promise<HttpResponse<DeleteOpeningHourExceptionController.Response>> {
    const { id } = request.params

    const deleted = await this.deleteOpeningHourException.deleteOpeningHourException({ id: Number(id) })
    if (!deleted) {
      throw new ApplicationError('OPENING_HOUR_EXCEPTION_NOT_FOUND', 'The opening hour exception does not exist.')
    }

    return ok({ deleted: true })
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
