import { ApplicationError } from '../../../domain/errors/application-error'
import { IGetOrderStock } from '../../../domain/use-cases/stock/get-order-stock'
import { GetOrderStockRepository } from '../../protocols/stock/get-order-stock-repository'

export class GetOrderStock implements IGetOrderStock {
  constructor(private readonly repository: GetOrderStockRepository) {}

  async getOrderStock({ id }: IGetOrderStock.Request): Promise<IGetOrderStock.Response> {
    const order = await this.repository.getOrderStock({ id })
    if (!order) {
      throw new ApplicationError('ORDER_NOT_FOUND', 'Pedido não encontrado.')
    }
    return {
      ...order,
      products: order.products.map((product) => ({
        ...product,
        pricePaid: Number(product.pricePaid),
        quantity: Number(product.quantity),
        modifications: product.modifications.map((modification) => ({
          ...modification,
          quantity: Number(modification.quantity),
          quantityDelta: Number(modification.quantityDelta),
          priceDelta: Number(modification.priceDelta),
        })),
        consumptions: product.consumptions.map((consumption) => ({ ...consumption, quantity: Number(consumption.quantity) })),
      })),
    }
  }
}
