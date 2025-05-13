import { Server } from 'socket.io';
import http from 'http';
import { logger } from '../monitoring';

// Queue events
const QUEUE_CHANGED = 'queue:changed';
const QUEUE_CALLED = 'queue:called';
const QUEUE_COMPLETED = 'queue:completed';

// Store for active connections
interface ActiveRoom {
  users: number;
  clinicType?: string;
}

class WebSocketServer {
  private io: Server | null = null;
  private activeRooms: Map<string, ActiveRoom> = new Map();

  initialize(server: http.Server) {
    this.io = new Server(server, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST'],
      },
    });

    this.io.on('connection', (socket) => {
      logger.info(`WebSocket client connected: ${socket.id}`);

      // Join room for specific clinic
      socket.on('join:clinic', (clinicType: string) => {
        const roomName = `clinic:${clinicType}`;
        socket.join(roomName);
        this.updateRoomCount(roomName, 1, clinicType);
        logger.info(`Client ${socket.id} joined room ${roomName}`);
      });

      // Leave room
      socket.on('leave:clinic', (clinicType: string) => {
        const roomName = `clinic:${clinicType}`;
        socket.leave(roomName);
        this.updateRoomCount(roomName, -1);
        logger.info(`Client ${socket.id} left room ${roomName}`);
      });

      // Disconnect
      socket.on('disconnect', () => {
        logger.info(`WebSocket client disconnected: ${socket.id}`);
      });
    });

    logger.info('WebSocket server initialized');
  }

  // Update room count when users join/leave
  private updateRoomCount(roomName: string, change: number, clinicType?: string) {
    if (!this.activeRooms.has(roomName)) {
      this.activeRooms.set(roomName, { users: 0, clinicType });
    }

    const room = this.activeRooms.get(roomName)!;
    room.users += change;

    if (room.users <= 0) {
      this.activeRooms.delete(roomName);
    } else {
      this.activeRooms.set(roomName, room);
    }
  }

  // Notify when queue data changes
  notifyQueueChanged(clinicType: string, data: any) {
    if (!this.io) return;

    const roomName = `clinic:${clinicType}`;
    this.io.to(roomName).emit(QUEUE_CHANGED, data);
    logger.info(`Notified queue changed for ${roomName}`);
  }

  // Notify when a patient is called
  notifyQueueCalled(clinicType: string, queueNumber: number, patientName: string) {
    if (!this.io) return;

    const roomName = `clinic:${clinicType}`;
    this.io.to(roomName).emit(QUEUE_CALLED, {
      queueNumber,
      patientName,
      clinicType,
      timestamp: new Date().toISOString(),
    });
    logger.info(`Notified queue called for ${roomName}: ${queueNumber}`);
  }

  // Notify when a patient examination is completed
  notifyQueueCompleted(clinicType: string, queueNumber: number) {
    if (!this.io) return;

    const roomName = `clinic:${clinicType}`;
    this.io.to(roomName).emit(QUEUE_COMPLETED, {
      queueNumber,
      clinicType,
      timestamp: new Date().toISOString(),
    });
    logger.info(`Notified queue completed for ${roomName}: ${queueNumber}`);
  }

  // Get statistics about active connections
  getStats() {
    const stats = {
      totalConnections: this.io?.sockets.sockets.size || 0,
      activeRooms: Object.fromEntries(this.activeRooms),
    };
    return stats;
  }
}

// Create singleton instance
const webSocketServer = new WebSocketServer();
export default webSocketServer;
