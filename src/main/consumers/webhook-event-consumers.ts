import { whatsappContext } from '../composition/whatsapp-context'

export default (): void => {
  whatsappContext.messageConsumer.handle()
  whatsappContext.automaticReplyConsumer.handle()
  whatsappContext.messageTypeReplyConsumer.handle()
}
