import { Transaction } from "sequelize"
import { Message } from "../../../domain/models/entities/Message"
import { IWhatsappMessageReceiver } from "../../../domain/use-cases/whatsapp/whatsapp-message-receiver"
import { GeminiClient } from "../../../infrastructure/db/postgres/helpers/gemini/gemini-client"
import { SYSTEM_INSTRUCTION } from "../../../infrastructure/db/postgres/helpers/gemini/systemInstruction"
import { SequelizeHelper } from "../../../infrastructure/db/postgres/helpers/sequelize-helper"
import { FindOrCreateContactRepository } from "../../protocols/contact/find-or-create-contact"
import { FindOrCreateConversationRepository } from "../../protocols/conversation/find-or-create-conversation"
import { CreateMessageRepository } from "../../protocols/message/create-message-repository"
import { FindConversationMessagesRepository } from "../../protocols/message/find-conversation-messages-repository"
import { SendMessageRepository } from "../../protocols/message/send-message-repository"

export class WhatsappMessageReceiver implements IWhatsappMessageReceiver {
  constructor(
    private readonly messageRepository: CreateMessageRepository & FindConversationMessagesRepository & SendMessageRepository,
    private readonly contactsRepository: FindOrCreateContactRepository,
    private readonly conversationsRepository: FindOrCreateConversationRepository,
  ) {}
  async receiveMessage(request: IWhatsappMessageReceiver.Request): Promise<IWhatsappMessageReceiver.Response> {
    const transaction = await SequelizeHelper.instance.sequelize.transaction()
    try {
      let messages: IWhatsappMessageReceiver.Response = []
      for (const message of request) {
        const contact = await this.contactsRepository.findOrCreateContact({ phoneNumber: message.from, name: message.contactName }, transaction)

        if (!contact) {
          throw new Error("Failed to find or create contact for incoming message")
        }

        const conversation = await this.conversationsRepository.findOrCreateConversation({ contactId: contact.id, mode: "ai" }, transaction)

        if (!conversation) {
          throw new Error("Failed to find or create conversation for contact")
        }

        if (!this.isSupportedMessageType(message)) {
          console.log("Unsupported message type", JSON.stringify(message))
          return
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

        messages.push(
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

        // console.log("conversation", conversation)
        if (conversation.mode === "ai") {
          const iaAnswer = await this.getGeminiAnswer(conversation, contact, transaction)
          messages.push(iaAnswer)
        }
      }
      await transaction.commit()
      return messages
    } catch (error) {
      await transaction.rollback()
      console.log("Error processing incoming WhatsApp message:", error)
      throw error
    }
  }

  private isSupportedMessageType(message: IWhatsappMessageReceiver.Request[number]): boolean {
    const supportedTypes = ["text", "image", "audio", "video", "document", "location", "contacts", "sticker"]
    return supportedTypes.includes(message.type)
  }

  private extractMessageContent(message: IWhatsappMessageReceiver.Request[number]): string {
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
