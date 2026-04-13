import { Router } from "express"
import { adaptRoute } from "../adapters/express/express-route-adapters"
import { makeCreateProductController } from "../factories/controllers/http/product/create-product-controller-factory"
import { makeDeleteProductController } from "../factories/controllers/http/product/delete-product-controller-factory"
// import { makeGetProductController } from "../factories/controllers/http/product/get-product-controller-factory"
// import { makeGetProductsController } from "../factories/controllers/http/product/get-products-controller-factory"
import { makeUpdateProductController } from "../factories/controllers/http/product/update-product-controller-factory"
import { isAuth } from "../middlewares/http/authentication/auth-middleware"

export default (router: Router): void => {
  router.post("/products", isAuth, adaptRoute(makeCreateProductController()))
  // router.get("/products", isAuth, adaptRoute(makeGetProductsController()))
  // router.get("/products/:id", isAuth, adaptRoute(makeGetProductController()))
  router.put("/products/:id", isAuth, adaptRoute(makeUpdateProductController()))
  router.delete("/products/:id", isAuth, adaptRoute(makeDeleteProductController()))
}
