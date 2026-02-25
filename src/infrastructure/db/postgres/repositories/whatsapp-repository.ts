import { QueryTypes } from "sequelize"
import { IGetWhatsapp } from "../../../../data/protocols/whatsapp/get-whatsapp"
import { SequelizeHelper } from "../helpers/sequelize-helper"

export class WhatsappRepository implements IGetWhatsapp {
  constructor(private readonly sequelize = SequelizeHelper.instance.sequelize) {}

  async getWhatsapp(): Promise<IGetWhatsapp.Response> {
    return await this.sequelize.query<IGetWhatsapp.Response>(`SELECT "accessToken", "whatsappBusinessPhoneNumberId" FROM "Whatsapps"`, {
      type: QueryTypes.SELECT,
      plain: true,
    })
  }
}
