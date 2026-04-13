import { Router } from "express"
import { adaptRoute } from "../adapters/express/express-route-adapters"
import { makeCreateIngredientController } from "../factories/controllers/http/ingredient/create-ingredient-controller-factory"
import { makeGetIngredientsController } from "../factories/controllers/http/ingredient/get-ingredients-controller-factory"
import { makeGetIngredientController } from "../factories/controllers/http/ingredient/get-ingredient-controller-factory"
import { makeUpdateIngredientController } from "../factories/controllers/http/ingredient/update-ingredient-controller-factory"
import { makeDeleteIngredientController } from "../factories/controllers/http/ingredient/delete-ingredient-controller-factory"
import { isAuth } from "../middlewares/http/authentication/auth-middleware"

export default (router: Router): void => {
  router.post("/ingredients", isAuth, adaptRoute(makeCreateIngredientController()))
  router.get("/ingredients", isAuth, adaptRoute(makeGetIngredientsController()))
  router.get("/ingredients/:id", isAuth, adaptRoute(makeGetIngredientController()))
  router.put("/ingredients/:id", isAuth, adaptRoute(makeUpdateIngredientController()))
  router.delete("/ingredients/:id", isAuth, adaptRoute(makeDeleteIngredientController()))
}
