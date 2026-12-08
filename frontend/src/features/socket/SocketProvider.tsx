import { useEffect, type ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import toast from 'react-hot-toast';
import { useAuth } from '../auth/AuthContext';

let socket: Socket | null = null;

export function SocketProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const token = localStorage.getItem('civiceye_token');

  useEffect(() => {
    if (!user || !token) {
      if (socket) socket.disconnect();
      return;
    }

    socket = io('http://localhost:4000', { auth: { token } });

    socket.on('connect', () => console.log('🔌 Connected to real-time server'));
    
    socket.on('notification', (data: { title: string; message: string; type: string }) => {
      // Show a beautiful toast notification
      if (data.type === 'SUCCESS') {
        toast.success(`${data.title}: ${data.message}`, { duration: 5000 });
      } else {
        toast(`${data.title}: ${data.message}`, { icon: '🔔', duration: 5000 });
      }
    });

    return () => {
      socket?.disconnect();
    };
  }, [user, token]);

  return <>{children}</>;
}