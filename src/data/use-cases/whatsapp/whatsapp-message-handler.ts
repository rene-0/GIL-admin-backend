import { Message } from "../../../domain/models/entities/Message"
import { IFindOrCreateConversation } from "../../../domain/use-cases/conversation/find-or-create-conversation"
import { IWhatsappMessageHandler } from "../../../domain/use-cases/whatsapp/whatsapp-message-handler"
import { bullMQManager } from "../../../infrastructure/db/postgres/helpers/bullmq"
import { SequelizeHelper } from "../../../infrastructure/db/postgres/helpers/sequelize-helper"
import { SocketIoHelper } from "../../../presentation/helpers/SocketIoHelper"
import { FindOrCreateContactRepository } from "../../protocols/contact/find-or-create-contact"
import { UpdateContactLastMessageAtRepository } from "../../protocols/contact/update-contact-last-message-at"
import { CreateMessageRepository } from "../../protocols/message/create-message-repository"
import { FindConversationMessagesRepository } from "../../protocols/message/find-conversation-messages-repository"
import { SendMessageRepository } from "../../protocols/message/send-message-repository"
import { FindWebhookEventByIdRepository } from "../../protocols/whatsapp/find-webhook-event-by-id"

export class WhatsappMessageHandler implements IWhatsappMessageHandler {
  constructor(
    private readonly findWebHookEvent: FindWebhookEventByIdRepository,
    private readonly messageRepository: CreateMessageRepository & FindConversationMessagesRepository & SendMessageRepository,
    private readonly contactsRepository: FindOrCreateContactRepository & UpdateContactLastMessageAtRepository,
    private readonly findOrCreateConversation: IFindOrCreateConversation,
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

      const conversation = await this.findOrCreateConversation.findOrCreateConversation({ contactId: contact.id, mode: "ai" })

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

      if (conversation.mode === "ai") {
        // Remove o job anterior caso exista para evitar múltiplas respostas do Gemini
        // Junto com delay cria efeito de debounce, garantindo que o Gemini só responda depois que o cliente parar de enviar mensagens por 3 segundos
        bullMQManager.removeJobIfExists("send-gemini-answer", `gemini-answer-${conversation.id}`)
        // Idealmente usar outbox pattern para evitar inconsistências, mas para simplificar estamos publicando o job diretamente
        bullMQManager.publish(
          "send-gemini-answer",
          "process-conversation",
          {
            conversationId: conversation.id,
          },
          {
            delay: 3000,
            jobId: `gemini-answer-${conversation.id}`,
          },
        )
      }

      await transaction.commit()

      newMessages.map((message) => SocketIoHelper.instance.io.emit("new-message", message))
      return newMessages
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
}
