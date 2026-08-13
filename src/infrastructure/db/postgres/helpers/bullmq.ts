import { DeduplicationOptions, Job, Queue, QueueOptions, Worker, WorkerOptions } from "bullmq"
import IORedis, { Redis } from "ioredis"
type Handler<T = any> = (data: T) => Promise<void>

class BullMQManager {
  private static instance: BullMQManager

  private redisConnection?: Redis
  private queues: Map<string, Queue> = new Map()
  private workers: Map<string, Worker> = new Map()
  private isConnecting = false

  private constructor() {}

  static getInstance() {
    if (!BullMQManager.instance) {
      BullMQManager.instance = new BullMQManager()
    }
    return BullMQManager.instance
  }

  /**
   * Garante que a conexão com o Redis esteja ativa
   */
  async connect(): Promise<Redis> {
    if (this.redisConnection) {
      return this.redisConnection
    }

    if (this.isConnecting) {
      await new Promise((res) => setTimeout(res, 300))
      return this.connect()
    }

    this.isConnecting = true

    try {
      // Configura a conexão com o Redis
      this.redisConnection = new IORedis(
        {
          host: process.env.REDIS_HOST || "localhost",
          port: Number(process.env.REDIS_PORT) || 6379,
          maxRetriesPerRequest: null,
        }, // Obrigatório para o BullMQ
      )

      this.redisConnection.on("connect", () => console.log("🎯 Redis conectado com sucesso"))

      this.redisConnection.on("error", (err) => console.error("Redis erro:", err))

      console.log("🐂 BullMQ (Redis) Inicializado")
      return this.redisConnection
    } catch (err) {
      console.error("Erro ao conectar no Redis:", err)
      this.isConnecting = false
      await new Promise((res) => setTimeout(res, 2000))
      return this.connect()
    } finally {
      this.isConnecting = false
    }
  }

  /**
   * Obtém ou cria uma instância de fila (Queue)
   */
  private async getOrCreateQueue(queueName: string): Promise<Queue> {
    const connection = await this.connect()

    if (!this.queues.has(queueName)) {
      const queueOpts: QueueOptions = { connection: connection as any }
      this.queues.set(queueName, new Queue(queueName, queueOpts))
    }

    return this.queues.get(queueName)!
  }

  /**
   * Publica um Job na fila (Equivalente ao publish do RabbitMQ)
   * Permite passar opções extras do BullMQ, como 'delay' e 'jobId'
   */
  async publish<T = any>(
    queueName: string,
    jobName: string,
    data: T,
    options?: {
      delay?: number
      jobId?: string
      deduplication?: DeduplicationOptions | undefined
    },
  ) {
    console.log("Puiblish queue", queueName, jobName, data, options)
    const queue = await this.getOrCreateQueue(queueName)

    // Se um jobId for passado e ele já existir na fila com delay, nós o removemos antes
    // Isso é essencial para o efeito de "Reset" do Debounce
    // if (options?.jobId && options?.delay) {
    //   console.log("options?.jobId && options?.delay", options?.jobId && options?.delay)
    //   const existingJob = await queue.getJob(options.jobId)
    //   if (existingJob) {
    //     console.log("existingJob", existingJob)
    //     await existingJob.remove()
    //   }
    // }

    await queue.add(jobName, data, {
      jobId: options?.jobId,
      delay: options?.delay,
      deduplication: options?.deduplication,
      attempts: 3, // Equivalente ao retry automático
      backoff: {
        type: "exponential",
        delay: 1000,
      },
      removeOnComplete: true, // Limpa o Redis após finalizar com sucesso
      removeOnFail: false, // Mantém no Redis se falhar para você analisar
    })
  }

  /**
   * Consome as mensagens da fila (Equivalente ao consume do RabbitMQ)
   */
  async consume<T = any>(queueName: string, handler: Handler<T>, concurrency = 10) {
    const connection = await this.connect()

    if (this.workers.has(queueName)) {
      throw new Error(`Já existe um consumer ativo para a fila: ${queueName}`)
    }

    const workerOpts: WorkerOptions = {
      connection: connection as any,
      concurrency, // Equivalente ao prefetch do RabbitMQ
    }

    const worker = new Worker(
      queueName,
      async (job: Job) => {
        try {
          await handler(job.data)
        } catch (err) {
          console.error(`Erro no worker da fila [${queueName}] - Job ID ${job.id}:`, err)
          throw err // Lançar o erro faz o BullMQ aplicar a estratégia de retry (attempts)
        }
      },
      workerOpts,
    )

    worker.on("failed", (job, err) => {
      console.error(`Job ${job?.id} falhou definitivamente:`, err.message)
    })

    this.workers.set(queueName, worker)
  }

  /**
   * Aumenta o delay de um job existente ou cria um novo job se ele não existir
   * Isso é útil para implementar um efeito de "debounce" em jobs que podem ser disparados várias vezes em sequência
   * Se o job já estiver na fila com delay, ele apenas aumenta o delay, evitando múltiplas execuções
   */
  async debounce<T>(queueName: string, jobName: string, jobId: string, data: T, delay: number) {
    const queue = await this.getOrCreateQueue(queueName)

    const existingJob = await queue.getJob(jobId)

    if (existingJob) {
      const state = await existingJob.getState()

      if (state === "delayed") {
        await existingJob.changeDelay(delay)
        return
      }

      if (state === "active") {
        return
      }

      if (state === "completed" || state === "failed") {
        await existingJob.remove()
      }
    }

    await queue.add(jobName, data, {
      jobId,
      delay,
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 1000,
      },
      removeOnComplete: true,
      removeOnFail: false,
    })
  }
}

export const bullMQManager = BullMQManager.getInstance()
