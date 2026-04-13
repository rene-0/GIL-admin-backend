import { Ingredient } from "../../../domain/models/entities/Ingredient"
import { Product } from "../../../domain/models/entities/Product"
import { IUpdateProduct } from "../../../domain/use-cases/product/update-product"
import { GetProductRepository } from "../../protocols/product/get-product-repository"
import { UpdateProductRepository } from "../../protocols/product/update-product-repository"

export class UpdateProduct implements IUpdateProduct {
  constructor(private readonly productRepository: UpdateProductRepository & GetProductRepository) {}

  async updateProduct(request: IUpdateProduct.Request): Promise<IUpdateProduct.Response> {
    const updatedProduct = await this.productRepository.updateProduct(request)
    if (!updatedProduct) {
      throw new Error("Failed to update the product")
    }
    const product = await this.productRepository.getProduct({ productId: updatedProduct.id })
    if (!product) {
      throw new Error("Failed to retrieve the created product")
    }
    const { id, name, price, ingredients, createdAt, updatedAt } = product
    return new Product(
      id,
      name,
      price,
      ingredients.map((ingredient) => new Ingredient(ingredient.id, ingredient.name, ingredient.createdAt, ingredient.updatedAt)),
      createdAt,
      updatedAt,
    )
  }
}
