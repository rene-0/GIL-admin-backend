import { Transaction } from "sequelize"
import { Message } from "../../../domain/models/entities/Message"
import { Order } from "../../../domain/models/entities/Order"
import { ICanCreateOrder } from "../../../domain/use-cases/can/can-create-order"
import { ICreateOrder } from "../../../domain/use-cases/order/create-order"
import { IWhatsappMessageHandler } from "../../../domain/use-cases/whatsapp/whatsapp-message-handler"
import { Content, GeminiClient } from "../../../infrastructure/db/postgres/helpers/gemini/gemini-client"
import { RedisClient } from "../../../infrastructure/db/postgres/helpers/redis"
import { SequelizeHelper } from "../../../infrastructure/db/postgres/helpers/sequelize-helper"
import { FindOrCreateContactRepository } from "../../protocols/contact/find-or-create-contact"
import { UpdateContactLastMessageAtRepository } from "../../protocols/contact/update-contact-last-message-at"
import { FindOrCreateConversationRepository } from "../../protocols/conversation/find-or-create-conversation"
import { CreateMessageRepository } from "../../protocols/message/create-message-repository"
import { FindConversationMessagesRepository } from "../../protocols/message/find-conversation-messages-repository"
import { SendMessageRepository } from "../../protocols/message/send-message-repository"
import { GetOrdersByContactIdRepository } from "../../protocols/order/get-orders-by-client-id-repository"
import { GetProductsRepository } from "../../protocols/product/get-products-repository"
import { FindWebhookEventByIdRepository } from "../../protocols/whatsapp/find-webhook-event-by-id"

type GetGeminiAnswerResponse = {
  message: Message
  order?: Order
}

export class WhatsappMessageHandler implements IWhatsappMessageHandler {
  constructor(
    private readonly findWebHookEvent: FindWebhookEventByIdRepository,
    private readonly messageRepository: CreateMessageRepository & FindConversationMessagesRepository & SendMessageRepository,
    private readonly contactsRepository: FindOrCreateContactRepository & UpdateContactLastMessageAtRepository,
    private readonly conversationsRepository: FindOrCreateConversationRepository,
    private readonly getProductsRepository: GetProductsRepository,
    private readonly getOrdersByContactIdRepository: GetOrdersByContactIdRepository,
    private readonly createOrder: ICreateOrder,
    private readonly canCreateOrder: ICanCreateOrder,
  ) {}
  async receiveMessage(request: IWhatsappMessageHandler.Request): Promise<IWhatsappMessageHandler.Response> {
    const transaction = await SequelizeHelper.instance.sequelize.transaction()
    try {
      if (!request) {
        transaction.rollback()
        throw new Error("No message payload provided in the request")
      }

      const webhookEvent = await this.findWebHookEvent.findWebhookEventById({ id: request.eventId })

      if (!webhookEvent) {
        transaction.rollback()
        throw new Error(`Webhook event with ID ${request.eventId} not found`)
      }

      const payload = webhookEvent.payload as IWhatsappMessageHandler.WhatsappEventPayload
      const messages = payload.entry[0].changes[0].value?.messages
      const contacts = payload.entry[0].changes[0].value?.contacts

      if (!messages) {
        console.log("WhatsApp non-message event:" /*, JSON.stringify(payload, null, 2)*/)
        await transaction.commit()
        return
      }

      if (!contacts || contacts.length === 0) {
        throw new Error("No contact information found in the WhatsApp message payload")
      }

      if (contacts && messages && contacts.length > 1) {
        console.warn("Received WhatsApp webhook with more than one contact", { contacts, messages })
      }
      const contactId = contacts[0].wa_id
      const contactName = contacts[0].profile.name

      const contact = await this.contactsRepository.findOrCreateContact({ phoneNumber: contactId, name: contactName }, transaction)

      if (!contact) {
        throw new Error("Failed to find or create contact for incoming message")
      }

      const conversation = await this.conversationsRepository.findOrCreateConversation({ contactId: contact.id, mode: "ai" }, transaction)

      if (!conversation) {
        throw new Error("Failed to find or create conversation for contact")
      }

      const newMessages: Message[] = []
      for (const message of messages) {
        if (!this.isSupportedMessageType(message)) {
          console.log("Unsupported message type", JSON.stringify(message))
          continue
        }

        const newMessage = await this.messageRepository.createMessage(
          {
            id: message.id,
            content: this.extractMessageContent(message),
            type: message.type,
            adminId: undefined,
            from: message.from,
            contactId: contact.id,
            conversationId: conversation.id,
            sender: "customer",
            sentAt: message.timestamp,
          },
          transaction,
        )

        await this.contactsRepository.updateContactLastMessageAt({ id: contact.id, lastMessageAt: message.timestamp }, transaction)

        if (!newMessage) {
          throw new Error("Failed to create customer message in database")
        }

        newMessages.push(
          new Message(
            newMessage.id,
            newMessage.content,
            newMessage.type,
            newMessage.from,
            newMessage.sender,
            newMessage.adminId,
            newMessage.contactId,
            newMessage.conversationId,
            newMessage.sentAt,
            newMessage.createdAt,
            newMessage.updatedAt,
          ),
        )
      }

      // simple debounce. Todo: implementar uma solução mais robusta
      const myTimestamp = Date.now()
      const redis = RedisClient.getInstance().client
      const debounceKey = `last_msg_time:${contactId}`
      await redis.set(debounceKey, myTimestamp)

      await new Promise((resolve) => setTimeout(resolve, 3000))

      const latestTimestamp = await redis.get(debounceKey)
      if (Number(latestTimestamp) !== myTimestamp) {
        console.log("Hit the debounce, skipping message processing", { contactId, myTimestamp, latestTimestamp })
        await transaction.commit()
        return
      }
      // simple debounce
      let createdOrder: Order | undefined = undefined

      if (conversation.mode === "ai") {
        const iaAnswer = await this.getGeminiAnswer(conversation, contact, transaction)
        if (iaAnswer) {
          newMessages.push(iaAnswer.message)
          createdOrder = iaAnswer?.order
        } else {
          console.log("No answer maybe function call")
        }
      }

      await transaction.commit()
      return { messages: newMessages, order: createdOrder }
    } catch (error) {
      await transaction.rollback()
      console.log("Error processing incoming WhatsApp message:", error)
      throw error
    }
  }

  private isSupportedMessageType(message: IWhatsappMessageHandler.Message): boolean {
    const supportedTypes = ["text", "image", "audio", "video", "document", "location", "contacts", "sticker"]
    return supportedTypes.includes(message.type)
  }

  private extractMessageContent(message: IWhatsappMessageHandler.Message): string {
    switch (message.type) {
      case "text":
        return message.text?.body || ""
      case "image":
        return message.type || ""
      case "audio":
        return message.type || ""
      case "video":
        return message.type || ""
      case "document":
        return message.type || ""
      case "location":
        return message.type
      case "contacts":
        return message.type
      case "sticker":
        return message.type
      default:
        return ""
    }
  }

  async getGeminiAnswer(
    conversation: FindOrCreateConversationRepository.Response,
    contact: FindOrCreateContactRepository.Response,
    transaction: Transaction,
  ): Promise<GetGeminiAnswerResponse | undefined> {
    const reversedHistory = await this.messageRepository.findConversationMessages({ conversationId: conversation.id }, transaction)
    const conversationHistory = reversedHistory.reverse()
    const historyForGemini: Content[] = conversationHistory.map(({ sender, content }) => ({
      role: sender === "customer" ? "user" : "model",
      parts: [{ text: content }],
    }))

    const products = await this.getProductsRepository.getProducts({}) // To do: Maybe cache this in Redis for performance

    const contactOrders = await this.getOrdersByContactIdRepository.getOrdersByContactId({ contactId: contact.id }) // To do: also cache this in Redis for performance

    const generatedResponse = await new GeminiClient(products.data, contactOrders).generateContent(historyForGemini)

    if (!generatedResponse) {
      throw new Error("Failed to generate response from Gemini")
    }

    const textResponses = generatedResponse
      .filter((part) => part.text)
      .map((part) => part.text?.trim())
      .filter(Boolean)
    const finalTextResponse = textResponses.join("\n")

    const createOrderFunctionCall = generatedResponse.find((part) => part?.functionCall?.name === "createOrder")
    const createOrderArgs = createOrderFunctionCall?.functionCall?.args
    let createdOrder: Order | undefined = undefined

    if (createOrderFunctionCall && createOrderArgs) {
      console.log("Gemini wants to call createOrder", JSON.stringify(createOrderFunctionCall, null, 2))
      const canCreateOrder = await this.canCreateOrder.canCreateOrder({ contactId: contact.id })

      if (canCreateOrder !== true) {
        console.log("Cant create order, reason:", canCreateOrder)
      } else {
        createdOrder = await this.createOrder.createOrder({
          adminId: undefined,
          products: createOrderArgs.products,
          contactId: contact.id,
          conversationId: conversation.id,
        })
      }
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
        to: contact.phoneNumber,
        sender: "ai",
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

    return { message, order: createdOrder }
  }
}
