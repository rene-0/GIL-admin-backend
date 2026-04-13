export interface IDeleteIngredient {
  deleteIngredient: (request: IDeleteIngredient.Request) => Promise<IDeleteIngredient.Response>
}

export namespace IDeleteIngredient {
  export type Request = {
    id: string
  }

  export type Response = boolean
}
