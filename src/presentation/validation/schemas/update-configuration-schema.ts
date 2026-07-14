import Joi from "joi"
import { UpdateConfigurationController } from "../../controllers/http/configuration/update-configuration-controller"

export const updateConfigurationSchema = Joi.object<UpdateConfigurationController.HttpRequest["body"]>({
  restaurantName: Joi.string().required(),
  deliveryFee: Joi.number().required(),
  storeStatus: Joi.string().valid("automatic", "open", "closed").required(),
  whatsappKey: Joi.string().required(),
  whatsappPhoneId: Joi.string().required(),
  whatsappAccountId: Joi.string().required(),
  geminiApiKey: Joi.string().required(),
})
