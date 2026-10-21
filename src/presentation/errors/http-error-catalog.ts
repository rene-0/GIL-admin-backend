import { ApplicationErrorCode } from '../../domain/errors/application-error-code'

export const httpErrorCatalog = {
  TABLE_NOT_FOUND: { statusCode: 404, message: 'Mesa não encontrada.' },
  TABLE_UNAVAILABLE: { statusCode: 400, message: 'A mesa está inativa. Selecione uma mesa ativa.' },
  TABLE_NAME_ALREADY_EXISTS: { statusCode: 409, message: 'Já existe uma mesa com esse nome.' },
  TABLE_IN_USE: { statusCode: 409, message: 'Esta mesa possui pedidos vinculados. Desative-a para preservar o histórico.' },
  INVALID_ORDER_TABLE: { statusCode: 400, message: 'Mesas só podem ser vinculadas a pedidos de consumo no local.' },
  AI_TABLE_ASSIGNMENT_FORBIDDEN: {
    statusCode: 403,
    message: 'O atendimento por IA no WhatsApp não pode atribuir mesas nem criar pedidos de consumo no local.',
  },
  INSUFFICIENT_STOCK: { statusCode: 409, message: 'Estoque insuficiente para aceitar o pedido.' },
  INVALID_ORDER_TRANSITION: { statusCode: 409, message: 'Esta alteração não é permitida no estado atual do pedido.' },
  VALIDATION_ERROR: { statusCode: 400, message: 'Confira os dados informados.' },
  DUPLICATE_PRODUCT_INGREDIENT: { statusCode: 400, message: 'Um ingrediente foi informado mais de uma vez no produto.' },
  ORDER_CANNOT_BE_CREATED: { statusCode: 400, message: 'Não foi possível criar o pedido com os dados informados.' },
  STORE_SERVICE_WINDOW_CLOSED: { statusCode: 400, message: 'A janela de atendimento está fechada para este contato.' },
  MESSAGES_NOT_AVAILABLE: { statusCode: 400, message: 'Não foi possível obter as mensagens deste contato.' },
  INVALID_OPENING_HOURS: { statusCode: 400, message: 'Os horários informados são inválidos.' },
  PRODUCT_NOT_FOUND: { statusCode: 404, message: 'Produto não encontrado.' },
  ORDER_NOT_FOUND: { statusCode: 404, message: 'Pedido não encontrado.' },
  INGREDIENT_NOT_FOUND: { statusCode: 404, message: 'Ingrediente não encontrado.' },
  CONVERSATION_NOT_FOUND: { statusCode: 404, message: 'Conversa não encontrada.' },
  CONFIGURATION_NOT_FOUND: { statusCode: 404, message: 'Configuração não encontrada.' },
  WHATSAPP_CONFIGURATION_NOT_FOUND: { statusCode: 404, message: 'Configuração do WhatsApp não encontrada.' },
  OPENING_HOUR_EXCEPTION_NOT_FOUND: { statusCode: 404, message: 'Exceção de horário não encontrada.' },
  OPENING_HOUR_NOT_FOUND: { statusCode: 404, message: 'Horário de funcionamento não encontrado.' },
  AUTHENTICATION_REQUIRED: { statusCode: 401, message: 'Não foi possível autenticar sua sessão.' },
  INVALID_CREDENTIALS: { statusCode: 401, message: 'Credenciais inválidas.' },
  INVALID_REFRESH_TOKEN: { statusCode: 403, message: 'A sessão expirou. Entre novamente.' },
  FORBIDDEN: { statusCode: 403, message: 'Você não tem permissão para esta ação.' },
} as const satisfies Partial<Record<ApplicationErrorCode, { statusCode: number; message: string }>>

export type PublicErrorCode = keyof typeof httpErrorCatalog
