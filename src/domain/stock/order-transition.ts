import { ApplicationError } from '../errors/application-error'
import { Order } from '../models/entities/Order'
import { IUpdateOrder } from '../use-cases/order/update-order'

export function validateOrderTransition(current: { status: Order['status']; returnToStock: boolean | null }, request: IUpdateOrder.Request) {
  const transitions: Record<Order['status'], Order['status'][]> = {
    pending: ['pending', 'accepted', 'canceled'],
    accepted: ['accepted', 'done', 'canceled'],
    done: ['done'],
    canceled: ['canceled'],
  }
  if (request.status && !transitions[current.status].includes(request.status)) {
    throw new ApplicationError('INVALID_ORDER_TRANSITION', 'Transição de pedido inválida.')
  }
  if (request.products !== undefined && current.status !== 'pending') {
    throw new ApplicationError('INVALID_ORDER_TRANSITION', 'Itens só podem ser alterados em pedidos pendentes.')
  }
  const fields = ['contactId', 'products', 'address', 'paymentType', 'deliveryType'] as const
  if (['done', 'canceled'].includes(current.status) && fields.some(field => request[field] !== undefined)) {
    throw new ApplicationError('INVALID_ORDER_TRANSITION', 'Pedidos encerrados não podem ser editados.')
  }
  if (current.status === 'accepted' && request.status === 'canceled' && typeof request.returnToStock !== 'boolean') {
    throw new ApplicationError('VALIDATION_ERROR', 'Informe se os itens devem voltar ao estoque ao cancelar o pedido aceito.')
  }
  if (request.returnToStock !== undefined) {
    if (request.status !== 'canceled' || current.status === 'pending') {
      throw new ApplicationError('VALIDATION_ERROR', 'A decisão de devolução exige o cancelamento de um pedido aceito.')
    }
    if (current.status === 'canceled' && request.returnToStock !== current.returnToStock) {
      throw new ApplicationError('INVALID_ORDER_TRANSITION', 'A decisão de devolução já foi registrada e não pode ser alterada.')
    }
  }
}
