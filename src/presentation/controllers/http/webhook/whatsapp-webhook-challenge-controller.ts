import { Request, Response } from "express"

export class WhatsappWebhookChallengeController {
  constructor() {}

  async handle(request: Request, response: Response): Promise<void> {
    try {
      const { "hub.mode": mode, "hub.challenge": challenge, "hub.verify_token": token } = request.query

      if (mode === "subscribe" && token === process.env.WB_VERIFICATION_TOKEN) {
        console.log("WEBHOOK VERIFIED")
        response.status(200).send(challenge)
      } else {
        response.status(403).end()
      }
    } catch (error) {
      response.status(500).end()
    }
  }
}
