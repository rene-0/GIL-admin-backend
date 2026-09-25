import { Ingredient } from "../../../domain/models/entities/Ingredient"
import { ApplicationError } from "../../../domain/errors/application-error"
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
    const duplicateId = request.ingredientIds.find((id, index) => request.ingredientIds.indexOf(id) !== index)
    if (duplicateId !== undefined) {
      throw new ApplicationError('DUPLICATE_PRODUCT_INGREDIENT', 'Um ingrediente aparece mais de uma vez no produto.', {
        parameters: { ingredientId: duplicateId, productName: request.name },
        issues: [{ code: 'DUPLICATE_VALUE', path: 'ingredientIds', parameters: { ingredientId: duplicateId } }],
      })
    }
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
      product.active,
    )
  }
}
