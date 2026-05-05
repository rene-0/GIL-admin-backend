import Redis from "ioredis"

export class RedisClient {
  private static instance: RedisClient
  private _client: Redis

  private constructor() {
    this._client = new Redis({
      host: process.env.REDIS_HOST || "localhost",
      port: Number(process.env.REDIS_PORT) || 6379,
      lazyConnect: true,
    })

    this._client.on("connect", () => {
      console.log("Redis conectado")
    })

    this._client.on("error", (err) => {
      console.error("Redis erro:", err)
    })
  }

  public static getInstance(): RedisClient {
    return RedisClient.instance
  }

  public static async createInstance() {
    if (!RedisClient.instance) {
      RedisClient.instance = new RedisClient()
      await RedisClient.instance._client.connect()
    }
  }

  public get client(): Redis {
    if (!this._client) {
      throw new Error("Redis client não inicializado")
    }
    return this._client
  }
}
