import http from "http"
import { Server } from "socket.io"

export class SocketIoHelper {
  private static _instance: SocketIoHelper
  public io: Server

  private constructor(server: http.Server) {
    this.io = new Server(server, { cors: { origin: "*" } }) // Todo: Change origin to production URL in production environment
  }

  public static createInstance(server: http.Server) {
    if (!SocketIoHelper._instance) {
      SocketIoHelper._instance = new SocketIoHelper(server)
    }
    console.log("SocketIoHelper instance created")
    return SocketIoHelper._instance
  }

  public static get instance(): SocketIoHelper {
    if (!SocketIoHelper._instance) {
      throw new Error("SocketIoHelper instance not created. Call createInstance() first.")
    }
    return SocketIoHelper._instance
  }
}
