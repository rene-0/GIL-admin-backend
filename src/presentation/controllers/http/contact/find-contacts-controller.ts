import { IFindContacts } from "../../../../domain/use-cases/contact/find-contacts"
import { ok } from "../../../helpers/http-response"
import { HttpRequest as Request, HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class FindContactsController implements HttpController {
  constructor(private readonly findContacts: IFindContacts) {}

  async handle(request: FindContactsController.HttpRequest): Promise<HttpResponse<FindContactsController.Response>> {
    const query = request.validated!.query

    const contacts = await this.findContacts.findContacts({ query })
    return ok(contacts.map((contact) => contact.toJson()))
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
