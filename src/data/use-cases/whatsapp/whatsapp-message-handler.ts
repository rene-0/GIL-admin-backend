import { Transaction } from "sequelize"
import { Message } from "../../../domain/models/entities/Message"
import { IWhatsappMessageHandler } from "../../../domain/use-cases/whatsapp/whatsapp-message-handler"
import { GeminiClient } from "../../../infrastructure/db/postgres/helpers/gemini/gemini-client"
import { SYSTEM_INSTRUCTION } from "../../../infrastructure/db/postgres/helpers/gemini/systemInstruction"
import { SequelizeHelper } from "../../../infrastructure/db/postgres/helpers/sequelize-helper"
import { FindOrCreateContactRepository } from "../../protocols/contact/find-or-create-contact"
import { FindOrCreateConversationRepository } from "../../protocols/conversation/find-or-create-conversation"
import { CreateMessageRepository } from "../../protocols/message/create-message-repository"
import { FindConversationMessagesRepository } from "../../protocols/message/find-conversation-messages-repository"
import { SendMessageRepository } from "../../protocols/message/send-message-repository"
import { FindWebhookEventByIdRepository } from "../../protocols/whatsapp/find-webhook-event-by-id"

export class WhatsappMessageHandler implements IWhatsappMessageHandler {
  constructor(
    private readonly findWebHookEvent: FindWebhookEventByIdRepository,
    private readonly messageRepository: CreateMessageRepository & FindConversationMessagesRepository & SendMessageRepository,
    private readonly contactsRepository: FindOrCreateContactRepository,
    private readonly conversationsRepository: FindOrCreateConversationRepository,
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
        console.log("WhatsApp non-message event:", JSON.stringify(payload, null, 2))
        await transaction.commit()
        return
      }

      if (contacts && messages && contacts.length > 1) {
        console.warn("Received WhatsApp webhook with more than one contact", { contacts, messages })
      }

      const contactsMap = new Map((contacts ?? []).map((contact) => [contact.wa_id, contact]))
      const formattedMessages = messages.map((message) => {
        const contact = contactsMap.get(message.from)
        if (!contact) {
          throw new Error(`Failed to find contact information for incoming message from ${message.from}`)
        }
        return {
          ...message,
          contact: {
            name: contact.profile.name,
            wa_id: contact.wa_id,
          },
        }
      })

      let newMessages: IWhatsappMessageHandler.Response = []
      for (const message of formattedMessages) {
        if (!this.isSupportedMessageType(message)) {
          console.log("Unsupported message type", JSON.stringify(message))
          continue
        }

        const contact = await this.contactsRepository.findOrCreateContact({ phoneNumber: message.from, name: message.contact.name }, transaction)

        if (!contact) {
          throw new Error("Failed to find or create contact for incoming message")
        }

        const conversation = await this.conversationsRepository.findOrCreateConversation({ contactId: contact.id, mode: "ai" }, transaction)

        if (!conversation) {
          throw new Error("Failed to find or create conversation for contact")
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
          },
          transaction,
        )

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
            newMessage.createdAt,
            newMessage.updatedAt,
          ),
        )

        if (conversation.mode === "ai") {
          const iaAnswer = await this.getGeminiAnswer(conversation, contact, transaction)
          newMessages.push(iaAnswer)
        }
      }
      await transaction.commit()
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

  async getGeminiAnswer(
    conversation: FindOrCreateConversationRepository.Response,
    contact: FindOrCreateContactRepository.Response,
    transaction: Transaction,
  ): Promise<Message> {
    const reversedHistory = await this.messageRepository.findConversationMessages({ conversationId: conversation.id }, transaction)
    const conversationHistory = reversedHistory.reverse()
    const generatedResponse = await new GeminiClient().generateContent(
      conversationHistory.map(({ sender, content }) => ({ role: sender === "customer" ? "user" : "model", parts: [{ text: content }] })),
      SYSTEM_INSTRUCTION,
    )

    console.log("Gemini generated response:", JSON.stringify(generatedResponse, null, 2))
    if (!generatedResponse) {
      throw new Error("Failed to generate response from Gemini")
    }

    if (generatedResponse.type !== "TEXT") {
      throw new Error("Gemini response is text, expected a function call. Response: " + JSON.stringify(generatedResponse))
    }

    const iaMessage = await this.messageRepository.sendMessage(
      {
        content: generatedResponse.content,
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

    return new Message(
      iaMessage.id,
      iaMessage.content,
      iaMessage.type,
      iaMessage.from,
      iaMessage.sender,
      iaMessage.adminId,
      iaMessage.contactId,
      iaMessage.conversationId,
      iaMessage.createdAt,
      iaMessage.updatedAt,
    )
  }
}
