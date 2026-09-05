import { Message } from "../../../domain/models/entities/Message"
import { ISendScheduleReply } from "../../../domain/use-cases/whatsapp/send-schedule-reply"
import { SocketIoHelper } from "../../../presentation/helpers/SocketIoHelper"
import { GetConfigurationRepository } from "../../protocols/configuration/get-configuration-repository"
import { FindConversationByIdRepository } from "../../protocols/conversation/find-conversation-by-id"
import { ConversationHasAIMessageRepository } from "../../protocols/message/conversation-has-ai-message"
import { SendMessageRepository } from "../../protocols/message/send-message-repository"
import { FindOpeningHourExceptionsByDateRepository } from "../../protocols/opening-hour-exception/find-opening-hour-exceptions-by-date-repository"
import { GetOpeningHoursRepository } from "../../protocols/opening-hour/get-opening-hours-repository"

export class SendScheduleReply implements ISendScheduleReply {
  constructor(
    private readonly conversationRepository: FindConversationByIdRepository,
    private readonly messageRepository: ConversationHasAIMessageRepository & SendMessageRepository,
    private readonly openingHourExceptionRepository: FindOpeningHourExceptionsByDateRepository,
    private readonly openingHourRepository: GetOpeningHoursRepository,
    private readonly configRepository: GetConfigurationRepository,
  ) {}
  async sendScheduleReply(request: ISendScheduleReply.Request): Promise<ISendScheduleReply.Response> {
    const configuration = await this.configRepository.getConfiguration()

    if (!configuration) {
      throw new Error("Configuration not found")
    }

    const conversation = await this.conversationRepository.findConversationById({ id: request.conversationId })

    if (!conversation) {
      throw new Error("Conversation not found")
    }

    if (conversation.mode === "agent") {
      return false
    }

    const hasAIMessage = await this.messageRepository.conversationHasAIMessage({ conversationId: request.conversationId })

    if (hasAIMessage) {
      return false
    }

    const now = new Date()

    const currentDateString = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'America/Sao_Paulo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(now);

    const currentTimeString = new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).format(now);

    const currentDateTimeOpeningHourExceptions = await this.openingHourExceptionRepository.findOpeningHourExceptionsByDate({
      date: currentDateString,
      time: currentTimeString,
    })

    const openingHours = await this.openingHourRepository.getOpeningHours()

    if (currentDateTimeOpeningHourExceptions.length > 0) {
      const closedException = currentDateTimeOpeningHourExceptions.find((exception) => exception.type === "closed")
      if (closedException) {
        const content =
          "🔔 *Mensagem Automática*\n" +
          "Olá! 😊 No momento estamos fechados.\n" +
          `Motivo: ${closedException.reason}\n` +
          "Agradecemos a compreensão! ❤️"
        const autoMessage = await this.messageRepository.sendMessage(
          {
            contactId: conversation.contactId,
            conversationId: conversation.id,
            sender: "automatic-schedule-reply",
            to: conversation.contact.phoneNumber,
            content,
          },
          {
            whatsappAccountId: configuration.config.whatsappAccountId,
            whatsappKey: configuration.config.whatsappKey,
            whatsappPhoneId: configuration.config.whatsappPhoneId,
          },
        )
        if (!autoMessage) {
          throw new Error("Failed to save Automatic message to database")
        }

        const message = new Message(
          autoMessage.id,
          autoMessage.content,
          autoMessage.type,
          autoMessage.from,
          autoMessage.sender,
          autoMessage.adminId,
          autoMessage.contactId,
          autoMessage.conversationId,
          autoMessage.sentAt,
          autoMessage.createdAt,
          autoMessage.updatedAt,
        )

        SocketIoHelper.instance.io.emit("new-message", message)
        return true
      }
    }

    // Convert JavaScript getDay (0-6, Sunday-Saturday) to system format (1-7, Monday-Sunday)
    const currentDayOfWeek = now.getDay() === 0 ? 7 : now.getDay()

    const isOpen = openingHours.some((oh) => {
      if (oh.id !== currentDayOfWeek) {
        return false
      }
      if (!oh.enabled) {
        return false
      }
      return oh.openingPeriods.some((period) => {
        return currentTimeString >= period.start && currentTimeString <= period.end
      })
    })

    const openException = currentDateTimeOpeningHourExceptions.find((exception) => exception.type === "open")

    if (!isOpen && !openException) {
      const openingHoursString = openingHours.map((openingHour) => {
        const sortedPeriods = openingHour.openingPeriods.sort((a, b) => a.start.localeCompare(b.start))
        if (!openingHour.enabled) {
          return `${openingHour.name}: *Fechado*\n`
        }
        return `${openingHour.name}:\n${sortedPeriods.map((period) => `${period.start} - ${period.end}`).join("\n")}\n`
      })
      const content =
        "🔔 *Mensagem Automática*\n" +
        "Olá! 😊 No momento estamos fechados.\n" +
        `Nosso horário de funcionamento é:\n${openingHoursString.join("\n")}\n` +
        "Agradecemos a compreensão! ❤️"
      const autoMessage = await this.messageRepository.sendMessage(
        {
          contactId: conversation.contactId,
          conversationId: conversation.id,
          sender: "automatic-schedule-reply",
          to: conversation.contact.phoneNumber,
          content,
        },
        {
          whatsappAccountId: configuration.config.whatsappAccountId,
          whatsappKey: configuration.config.whatsappKey,
          whatsappPhoneId: configuration.config.whatsappPhoneId,
        },
      )

      if (!autoMessage) {
        throw new Error("Failed to save Automatic message to database")
      }

      const message = new Message(
        autoMessage.id,
        autoMessage.content,
        autoMessage.type,
        autoMessage.from,
        autoMessage.sender,
        autoMessage.adminId,
        autoMessage.contactId,
        autoMessage.conversationId,
        autoMessage.sentAt,
        autoMessage.createdAt,
        autoMessage.updatedAt,
      )

      SocketIoHelper.instance.io.emit("new-message", message)
      return true
    }

    return false
  }
}
