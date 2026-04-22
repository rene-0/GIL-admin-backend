export interface DeleteOrderRepository {
  deleteOrder: (request: DeleteOrderRepository.Request) => Promise<DeleteOrderRepository.Response>
}

export namespace DeleteOrderRepository {
  export type Request = {
    orderId: string
  }

  export type Response = boolean
}
