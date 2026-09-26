import { Ingredient } from "../../../domain/models/entities/Ingredient"
import { Product } from "../../../domain/models/entities/Product"
import { IGetProducts } from "../../../domain/use-cases/product/get-products"
import { GetProductsRepository } from "../../protocols/product/get-products-repository"

export class GetProducts implements IGetProducts {
  constructor(private readonly productRepository: GetProductsRepository) {}
  async getProducts({ offset, limit, name, ids, active }: IGetProducts.Request): Promise<IGetProducts.Response> {
    const result = await this.productRepository.getProducts({ offset, limit, name, ids, active })

    return {
      data: result.data.map(
        (product) =>
          new Product(
            product.id,
            product.name,
            product.price,
            product.ingredients.map((ingredient) => new Ingredient(ingredient.id, ingredient.name, ingredient.createdAt, ingredient.updatedAt)),
            product.createdAt,
            product.updatedAt,
            product.active,
          ),
      ),
      total: result.total,
      offset: result.offset,
      limit: result.limit,
    }
  }
}
