export interface IGetOrderStock {
  getOrderStock: (request: IGetOrderStock.Request) => Promise<IGetOrderStock.Response>
}

export namespace IGetOrderStock {
  export type Request = {
    id: string
  }

  export type Response = {
    id: string
    status: 'pending' | 'accepted' | 'canceled' | 'done'
    returnToStock: boolean | null
    products: Product[]
  }

  export type Modification = {
    id: string
    orderProductId: string
    ingredientId: string
    stockItemId: string
    type: 'add' | 'remove'
    quantity: number
    quantityDelta: number
    priceDelta: number
  }

  export type Consumption = {
    id: string
    orderProductId: string
    stockItemId: string
    quantity: number
  }

  export type Product = {
    orderProductId: string
    productId: string
    pricePaid: number
    quantity: number
    modifications: Modification[]
    consumptions: Consumption[]
  }
}
