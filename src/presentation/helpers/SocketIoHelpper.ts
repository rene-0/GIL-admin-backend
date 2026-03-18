import http from "http"
import { Server } from "socket.io"

export class SocketIoHelper {
  private static _instance: SocketIoHelper
  public io: Server

  private constructor(server?: http.Server) {
    this.io = new Server(server)
    this.io.attach(server, { cors: { origin: "*" } }) // Configure CORS to allow requests from any origin latter
  }

  public static createInstance(server?: http.Server) {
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
