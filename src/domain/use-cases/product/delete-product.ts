export interface IDeleteProduct {
  deleteProduct: (request: IDeleteProduct.Request) => Promise<IDeleteProduct.Response>
}

export namespace IDeleteProduct {
  export type Request = {
    id: string
  }

  export type Response = boolean
}
