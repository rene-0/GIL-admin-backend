export interface Message {
  id: string
  content: string
  type: string
  from: string
  sender: "agent" | "customer" | "ai"
  adminId: string
  contactId: string
  createdAt: string
  updatedAt: string
}
