import { Ingredient } from "../../../domain/models/entities/Ingredient"
import { Product } from "../../../domain/models/entities/Product"
import { ICreateProduct } from "../../../domain/use-cases/product/create-product"
import { CreateProductRepository } from "../../protocols/product/create-product-repository"
import { GetProductRepository } from "../../protocols/product/get-product-repository"

export class CreateProduct implements ICreateProduct {
  constructor(
    private readonly createProductRepository: CreateProductRepository,
    private readonly productRepository: GetProductRepository,
  ) {}

  async createProduct(request: ICreateProduct.Request): Promise<ICreateProduct.Response> {
    const newProduct = await this.createProductRepository.createProduct(request)
    const product = await this.productRepository.getProduct({ productId: newProduct.id })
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
