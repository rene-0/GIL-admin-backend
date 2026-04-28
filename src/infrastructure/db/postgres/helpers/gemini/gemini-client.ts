import axios, { AxiosInstance } from "axios"

/**
 * Interfaces para a estrutura da API do Gemini
 */
export interface GeminiRequest {
  contents: Content[]
  generationConfig?: GenerationConfig
  safetySettings?: SafetySetting[]
  systemInstruction?: Content
  tools?: Tool[]
}

export interface Tool {
  functionDeclarations: FunctionDeclaration[]
}

export interface FunctionDeclaration {
  name: string
  description: string
  parameters: {
    type: "object"
    properties: Record<string, any>
    required?: string[]
  }
}

export interface Content {
  role?: "user" | "model"
  parts: Part[]
}

export interface Part {
  text?: string
  inlineData?: {
    mimeType: string
    data: string // Base64
  }
  functionCall?: {
    name: string
    args: Record<string, any>
  }
  functionResponse?: {
    name: string
    response: Record<string, any>
  }
}

export interface GenerationConfig {
  temperature?: number
  topP?: number
  topK?: number
  maxOutputTokens?: number
  stopSequences?: string[]
  responseMimeType?: "text/plain" | "application/json"
}

export interface SafetySetting {
  category: "HARM_CATEGORY_HARASSMENT" | "HARM_CATEGORY_HATE_SPEECH" | "HARM_CATEGORY_SEXUALLY_EXPLICIT" | "HARM_CATEGORY_DANGEROUS_CONTENT"
  threshold: "BLOCK_NONE" | "BLOCK_LOW_AND_ABOVE" | "BLOCK_MED_AND_ABOVE" | "BLOCK_ONLY_HIGH"
}

export interface GeminiResponse {
  candidates: Candidate[]
  usageMetadata: UsageMetadata
  modelVersion: string
}

export interface Candidate {
  content: Content
  finishReason: "STOP" | "MAX_TOKENS" | "SAFETY" | "RECITATION" | "OTHER"
  index: number
  safetyRatings?: SafetyRating[]
}

export interface SafetyRating {
  category: string
  probability: "NEGLIGIBLE" | "LOW" | "MEDIUM" | "HIGH"
}

export interface UsageMetadata {
  promptTokenCount: number
  candidatesTokenCount?: number
  totalTokenCount: number
}

export type GeminiModel = "gemini-1.5-flash" | "gemini-1.5-flash-8b" | "gemini-1.5-pro" | (string & {})

/**
 * Tipo de retorno processado para facilitar o uso no backend
 */
export type ProcessedResponse = { type: "TEXT"; content: string } | { type: "FUNCTION_CALL"; name: string; args: any }

export class GeminiClient {
  private axiosInstance: AxiosInstance
  private apiKey: string = process.env.GEMINI_API_KEY || ""
  private baseUrl = "https://generativelanguage.googleapis.com/v1beta/models"
  private model: GeminiModel = "gemini-2.5-flash"

  constructor() {
    this.axiosInstance = axios.create({
      headers: {
        "Content-Type": "application/json",
        // "x-goog-api-key": this.apiKey,
        Authorization: undefined,
      },
    })
  }

  /**
   * Envia o prompt com suporte a System Instruction e Tools (Function Calling)
   */
  public async generateContent(
    history: Content[],
    systemInstructionText: string,
    tools?: Tool[],
    config?: Partial<GenerationConfig>,
  ): Promise<ProcessedResponse> {
    const url = `${this.baseUrl}/${this.model}:generateContent?key=${this.apiKey}`
    console.log("history", JSON.stringify(history, null, 2))

    const payload: GeminiRequest = {
      systemInstruction: {
        parts: [{ text: systemInstructionText }],
      },
      contents: history,
      tools: tools,
      generationConfig: {
        temperature: 0.7,
        ...config,
      },
      safetySettings: [
        { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
        { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
        { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
        { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" },
      ],
    }

    try {
      const response = await this.axiosInstance.post<GeminiResponse>(url, payload)

      console.log("Raw Gemini response:", JSON.stringify(response.data, null, 2))

      const candidate = response.data.candidates?.[0]
      const part = candidate?.content?.parts?.[0]

      if (!part) {
        if (candidate?.finishReason === "SAFETY") {
          throw new Error("A resposta foi bloqueada pelos filtros de segurança.")
        }
        return { type: "TEXT", content: "O modelo retornou uma resposta vazia." }
      }

      // Verifica se o modelo quer chamar uma função (Tool Use)
      if (part.functionCall) {
        return {
          type: "FUNCTION_CALL",
          name: part.functionCall.name,
          args: part.functionCall.args,
        }
      }

      // Retorno de texto comum
      return { type: "TEXT", content: part.text || "" }
    } catch (error: any) {
      const errorMessage = error.response?.data?.error?.message || error.message
      console.error("Gemini error:", JSON.stringify(error, null, 2))
      throw new Error(`Erro na chamada ao Gemini: ${errorMessage}`)
    }
  }
}
