import amqp, { Channel, ChannelModel, ConsumeMessage } from "amqplib"

type Handler<T = any> = (data: T) => Promise<void>

class RabbitMQ {
  private static instance: RabbitMQ

  private connection?: ChannelModel
  private channel?: Channel
  private isConnecting = false

  private constructor() {}

  static getInstance() {
    if (!RabbitMQ.instance) {
      RabbitMQ.instance = new RabbitMQ()
    }
    return RabbitMQ.instance
  }

  async connect(): Promise<void> {
    if (this.channel) return

    if (this.isConnecting) {
      await new Promise((res) => setTimeout(res, 300))
      return this.connect()
    }

    this.isConnecting = true

    try {
      this.connection = await amqp.connect(process.env.RABBITMQ_URL || "amqp://localhost")

      this.connection.on("close", () => {
        console.error("RabbitMQ connection closed")
        this.channel = undefined as any
        setTimeout(() => this.connect(), 2000)
      })

      this.connection.on("error", (err) => {
        console.error("RabbitMQ error:", err)
      })

      this.channel = await this.connection.createChannel()

      await this.channel.assertExchange("messages", "direct", {
        durable: true,
      })

      console.log("🐰 RabbitMQ conectado")
    } catch (err) {
      console.error("Erro ao conectar RabbitMQ:", err)
      setTimeout(() => this.connect(), 2000)
    } finally {
      this.isConnecting = false
    }
  }

  private getChannel(): Channel {
    if (!this.channel) {
      throw new Error("RabbitMQ não conectado")
    }
    return this.channel
  }

  async publish(routingKey: string, data: any) {
    await this.connect()

    const channel = this.getChannel()

    channel.publish("messages", routingKey, Buffer.from(JSON.stringify(data)), { persistent: true })
  }

  async consume<T = any>(queue: string, routingKey: string, handler: Handler<T>) {
    await this.connect()

    const channel = this.getChannel()

    await channel.assertQueue(queue, {
      durable: true,
    })

    await channel.bindQueue(queue, "messages", routingKey)

    channel.prefetch(10)

    channel.consume(queue, async (msg: ConsumeMessage | null) => {
      if (!msg) return

      try {
        const data = JSON.parse(msg.content.toString())

        await handler(data)

        channel.ack(msg)
      } catch (err) {
        console.error("Erro no consumer:", err)

        channel.nack(msg, false, true) // retry
      }
    })
  }
}

export const rabbit = RabbitMQ.getInstance()
