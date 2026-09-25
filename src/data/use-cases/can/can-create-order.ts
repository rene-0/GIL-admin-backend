import { ICanCreateOrder } from "../../../domain/use-cases/can/can-create-order"
import { FindContactByIdRepository } from "../../protocols/contact/find-contact-by-id"
import { FindContactPendingOrdersRepository } from "../../protocols/order/find-contact-pending-orders-repository"

export class CanCreateOrder implements ICanCreateOrder {
  constructor(
    private readonly findContactByIdRepository: FindContactByIdRepository,
    private readonly findContactPendingOrdersRepository: FindContactPendingOrdersRepository,
  ) {}
  async canCreateOrder({ contactId }: ICanCreateOrder.Request): Promise<ICanCreateOrder.Response> {
    const contact = await this.findContactByIdRepository.findContactById({ id: contactId })

    if (!contact) {
      return {
        message: "Contato não encontrado",
      }
    }

    // Contato já tem um pedido em andamento
    const pendingOrder = await this.findContactPendingOrdersRepository.findContactPendingOrders({ contactId })
    if (pendingOrder.length > 0) {
      return {
        message: "O contato já possui um pedido em andamento",
      }
    }

    return true
  }
}
