import { Request } from "express"
import { IFindContacts } from "../../../../domain/use-cases/contact/find-contacts"
import { badRequest, ok, serverError } from "../../../helpers/http-helper"
import { HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class FindContactsController implements HttpController {
  constructor(private readonly findContacts: IFindContacts) {}

  async handle(request: FindContactsController.HttpRequest): Promise<HttpResponse<FindContactsController.Response>> {
    try {
      const query = String(request.query?.query || "").trim()
      if (!query) {
        return badRequest(new Error("Query parameter is required"))
      }

      const contacts = await this.findContacts.findContacts({ query })
      return ok(contacts.map((contact) => contact.toJson()))
    } catch (error) {
      return serverError(error)
    }
  }
}

export namespace FindContactsController {
  export type HttpRequest = Request<any, any, any, { query?: string }>

  export type Response = Contact[]

  type Contact = {
    id: string
    name: string
    phoneNumber: string
    lastMessageAt: string | null
    createdAt: string
    updatedAt: string
  }
}
