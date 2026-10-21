import { ICanCreateOrder } from "../../../domain/use-cases/can/can-create-order"
import { IUpdateConversation } from "../../../domain/use-cases/conversation/update-conversation"
import { ICreateOrder } from "../../../domain/use-cases/order/create-order"
import { Part } from "../../../infrastructure/db/postgres/helpers/gemini/gemini-client"
import { FindConversationByIdRepository } from "../../protocols/conversation/find-conversation-by-id"

export class GeminiToolExecutor {
  constructor(
    private readonly createOrder: ICreateOrder,
    private readonly canCreateOrder: ICanCreateOrder,
    private readonly updateConversation: IUpdateConversation,
  ) {}

  async execute(conversation: FindConversationByIdRepository.Response, generatedResponse: Part[]): Promise<void> {
    const functionCalls = generatedResponse.map((part) => part.functionCall).filter(Boolean)
    const functionNames = functionCalls.map((call) => call!.name)

    if (functionNames.includes("createOrder")) {
      await this.createOrderFromFunctionCall(conversation, generatedResponse)
    }

    if (functionNames.includes("requestHumanIntervention")) {
      await this.requestHumanInterventionFromFunctionCall(conversation, generatedResponse)
    }
  }

  private async createOrderFromFunctionCall(conversation: FindConversationByIdRepository.Response, generatedResponse: Part[]): Promise<void> {
    const functionCall = generatedResponse.find((part) => part.functionCall?.name === "createOrder")?.functionCall
    if (!functionCall?.args) {
      return
    }

    // Tool arguments are untrusted: never allow AI to assign a table or use dine-in.
    if (functionCall.args.tableId != null || functionCall.args.table != null || !['delivery', 'takeout'].includes(functionCall.args.deliveryType)) {
      await this.updateConversation.updateConversation({ id: conversation.id, mode: 'agent' })
      return
    }

    const canCreateOrder = await this.canCreateOrder.canCreateOrder({ contactId: conversation.contact.id })
    if (canCreateOrder !== true) {
      console.log("Cant create order, reason:", canCreateOrder)
      return
    }

    await this.createOrder.createOrder({
      adminId: undefined,
      products: functionCall.args.products,
      contactId: conversation.contact.id,
      conversationId: conversation.id,
      address: functionCall.args.address,
      paymentType: functionCall.args.paymentType,
      deliveryType: functionCall.args.deliveryType,
    })
  }

  private async requestHumanInterventionFromFunctionCall(
    conversation: FindConversationByIdRepository.Response,
    generatedResponse: Part[],
  ): Promise<void> {
    const functionCall = generatedResponse.find((part) => part.functionCall?.name === "requestHumanIntervention")?.functionCall
    if (!functionCall?.args) {
      return
    }

    console.log("Gemini requests human intervention", JSON.stringify(functionCall, null, 2))
    await this.updateConversation.updateConversation({
      id: conversation.id,
      mode: "agent",
    })
  }
}
