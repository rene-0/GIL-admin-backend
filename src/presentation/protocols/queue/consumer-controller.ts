export interface ConsumerController {
  handle: () => Promise<void>
}
