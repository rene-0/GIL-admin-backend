import { IGetContacts } from "../../../../domain/use-cases/contact/get-contacts"
import { ok } from "../../../helpers/http-response"
import { HttpRequest as Request, HttpResponse } from "../../../protocols/http/http"
import { HttpController } from "../../../protocols/http/http-controller"

export class GetContactsController implements HttpController {
  constructor(private readonly getContacts: IGetContacts) {}

  async handle(): Promise<HttpResponse<GetContactsController.Response>> {
    const contacts = await this.getContacts.getContacts()
    return ok(contacts.map((contact) => contact.toJson()))
  }
}

export namespace GetContactsController {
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
