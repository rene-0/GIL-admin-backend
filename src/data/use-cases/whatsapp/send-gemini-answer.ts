import { Message } from "../../../domain/models/entities/Message"
import { ICanCreateOrder } from "../../../domain/use-cases/can/can-create-order"
import { IUpdateConversation } from "../../../domain/use-cases/conversation/update-conversation"
import { ICreateOrder } from "../../../domain/use-cases/order/create-order"
import { ISendGeminiAnswer } from "../../../domain/use-cases/whatsapp/send-gemini-answer"
import { Content, GeminiClient, Part } from "../../../infrastructure/db/postgres/helpers/gemini/gemini-client"
import { SequelizeHelper } from "../../../infrastructure/db/postgres/helpers/sequelize-helper"
import { SocketIoHelper } from "../../../presentation/helpers/SocketIoHelper"
import { GetConfigurationRepository } from "../../protocols/configuration/get-configuration-repository"
import { FindConversationByIdRepository } from "../../protocols/conversation/find-conversation-by-id"
import { CreateMessageRepository } from "../../protocols/message/create-message-repository"
import { FindConversationMessagesRepository } from "../../protocols/message/find-conversation-messages-repository"
import { SendMessageRepository } from "../../protocols/message/send-message-repository"
import { GetOrdersByContactIdRepository } from "../../protocols/order/get-orders-by-client-id-repository"
import { GetProductsRepository } from "../../protocols/product/get-products-repository"

export class SendGeminiAnswer implements ISendGeminiAnswer {
  constructor(
    private readonly messageRepository: CreateMessageRepository & FindConversationMessagesRepository & SendMessageRepository,
    private readonly findConversationByIdRepository: FindConversationByIdRepository,
    private readonly getProductsRepository: GetProductsRepository,
    private readonly getOrdersByContactIdRepository: GetOrdersByContactIdRepository,
    private readonly createOrder: ICreateOrder,
    private readonly canCreateOrder: ICanCreateOrder,
    private readonly updateConversation: IUpdateConversation,
    private readonly configurationRepository: GetConfigurationRepository,
  ) {}

  // To do: usar outbox pattern
  async sendGeminiAnswer({ conversationId }: ISendGeminiAnswer.Request): Promise<ISendGeminiAnswer.Response> {
    const transaction = await SequelizeHelper.instance.sequelize.transaction()

    try {
      const configuration = await this.configurationRepository.getConfiguration()

      if (!configuration) {
        throw new Error("Configuration not found")
      }

      const conversation = await this.findConversationByIdRepository.findConversationById({ id: conversationId }, transaction)

      if (!conversation) {
        throw new Error("Conversation not found")
      }

      const contact = conversation.contact

      // To do: Maybe cache this in Redis for performance
      const reversedHistory = await this.messageRepository.findConversationMessages({ conversationId }, transaction)
      const conversationHistory = reversedHistory.reverse()
      const historyForGemini: Content[] = conversationHistory.map(({ sender, content }) => ({
        role: sender === "customer" ? "user" : "model",
        parts: [{ text: content }],
      }))

      // To do: Maybe cache this in Redis for performance
      const products = await this.getProductsRepository.getProducts({})

      // To do: also cache this in Redis for performance
      const contactOrders = await this.getOrdersByContactIdRepository.getOrdersByContactId({ contactId: contact.id })

      const generatedResponse = await new GeminiClient(configuration.config.geminiApiKey, products.data, contactOrders).generateContent(
        historyForGemini,
      )

      if (!generatedResponse) {
        throw new Error("Failed to generate response from Gemini")
      }

      const textResponses = generatedResponse
        .filter((part) => part.text)
        .map((part) => part.text?.trim())
        .filter(Boolean)
      let finalTextResponse = textResponses.join("\n")

      const functionCalls = generatedResponse.map((part) => part?.functionCall).filter(Boolean)
      const functionNames = functionCalls.map((call) => call?.name).filter(Boolean)

      if (functionNames.includes("createOrder")) {
        await this.callCreateOrderFunction(conversation, generatedResponse)
        if (!finalTextResponse) {
          finalTextResponse = "Seu pedido já foi registrado e está sendo preparado na cozinha."
        }
      }

      if (functionNames.includes("requestHumanIntervention")) {
        await this.callRequestHumanInterventionFunction(conversation, generatedResponse)
      }

      if (!finalTextResponse) {
        return undefined
      }

      const iaMessage = await this.messageRepository.sendMessage(
        {
          content: finalTextResponse,
          adminId: undefined,
          contactId: contact.id,
          conversationId: conversation.id,
          to: conversation.contact.phoneNumber,
          sender: "ai",
        },
        {
          whatsappKey: configuration.config.whatsappKey,
          whatsappPhoneId: configuration.config.whatsappPhoneId,
          whatsappAccountId: configuration.config.whatsappAccountId,
        },
        transaction,
      )

      if (!iaMessage) {
        throw new Error("Failed to save AI message to database")
      }

      const message = new Message(
        iaMessage.id,
        iaMessage.content,
        iaMessage.type,
        iaMessage.from,
        iaMessage.sender,
        iaMessage.adminId,
        iaMessage.contactId,
        iaMessage.conversationId,
        iaMessage.sentAt,
        iaMessage.createdAt,
        iaMessage.updatedAt,
      )

      SocketIoHelper.instance.io.emit("new-message", message)
      await transaction.commit()
    } catch (error) {
      await transaction.rollback()
      console.log("Error sending gemini answer:", error)
      throw error
    }
  }

  private async callCreateOrderFunction(conversation: FindConversationByIdRepository.Response, generatedResponse: Part[]) {
    const createOrderFunctionCall = generatedResponse.find((part) => part?.functionCall?.name === "createOrder")
    const createOrderFunctionArgs = createOrderFunctionCall?.functionCall?.args

    if (createOrderFunctionCall && createOrderFunctionArgs) {
      console.log("Gemini wants to call createOrder", JSON.stringify(createOrderFunctionCall, null, 2))
      const canCreateOrder = await this.canCreateOrder.canCreateOrder({ contactId: conversation.contact.id })

      if (canCreateOrder !== true) {
        console.log("Cant create order, reason:", canCreateOrder)
      } else {
        await this.createOrder.createOrder({
          adminId: undefined,
          products: createOrderFunctionArgs.products,
          contactId: conversation.contact.id,
          conversationId: conversation.id,
        })
      }
    }
  }

  private async callRequestHumanInterventionFunction(conversation: FindConversationByIdRepository.Response, generatedResponse: Part[]) {
    const requestHumanInterventionFunctionCall = generatedResponse.find((part) => part?.functionCall?.name === "requestHumanIntervention")
    const requestHumanInterventionFunctionArgs = requestHumanInterventionFunctionCall?.functionCall?.args

    if (requestHumanInterventionFunctionCall && requestHumanInterventionFunctionArgs) {
      console.log("Gemini requests human intervention", JSON.stringify(requestHumanInterventionFunctionCall, null, 2))
      const reason = requestHumanInterventionFunctionArgs.reason || "No reason provided"
      console.log(`Requesting human intervention for contact ${conversation.contact.id} due to reason: ${reason}`)
      await this.updateConversation.updateConversation({
        id: conversation.id,
        mode: "agent",
      })
    }
  }
}
