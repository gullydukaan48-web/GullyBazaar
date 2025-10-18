
'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { useAuth } from '@/context/auth-context';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import type { ChatMessage } from '@/lib/types';
import { collection, query, orderBy, addDoc, serverTimestamp } from 'firebase/firestore';
import { Avatar, AvatarFallback } from './ui/avatar';
import { cn } from '@/lib/utils';
import { Loader2, MessageSquare, Send } from 'lucide-react';

function ChatBubble({ message, isCurrentUser }: { message: ChatMessage; isCurrentUser: boolean }) {
  return (
    <div className={cn('flex items-end gap-2', isCurrentUser ? 'justify-end' : 'justify-start')}>
      {!isCurrentUser && (
        <Avatar className="h-8 w-8">
          <AvatarFallback>{message.authorName.charAt(0)}</AvatarFallback>
        </Avatar>
      )}
      <div
        className={cn(
          'max-w-xs rounded-lg px-4 py-2 md:max-w-md',
          isCurrentUser ? 'rounded-br-none bg-primary text-primary-foreground' : 'rounded-bl-none bg-muted'
        )}
      >
        <p className="text-sm">{message.text}</p>
        <p className="mt-1 text-right text-xs opacity-70">
          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </div>
  );
}

export default function ChatDialog({ orderId }: { orderId: string }) {
  const { firestore } = useFirebase();
  const { user } = useAuth();
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const messagesQuery = useMemoFirebase(() => {
    if (!firestore || !orderId) return null;
    return query(collection(firestore, `chats/${orderId}/messages`), orderBy('timestamp', 'asc'));
  }, [firestore, orderId]);

  const { data: messages, isLoading } = useCollection<ChatMessage>(messagesQuery);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore || !user || !newMessage.trim()) return;

    const messageData = {
      authorId: user.id,
      authorName: user.name,
      text: newMessage,
      timestamp: new Date().toISOString(), // Use client time for immediate display
    };

    setNewMessage('');
    // The collection path must match the structure defined in backend.json
    await addDoc(collection(firestore, `chats/${orderId}/messages`), {
        ...messageData,
        // Use serverTimestamp for accuracy, though client time is used for optimistic UI
        timestamp: serverTimestamp(),
    });
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline">
            <MessageSquare className="mr-2 h-4 w-4" />
            Chat
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg h-[80vh] flex flex-col p-0">
        <DialogHeader className="p-6 pb-4 border-b">
          <DialogTitle>Chat for Order #{orderId.slice(-6).toUpperCase()}</DialogTitle>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {isLoading && (
             <div className="flex h-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
             </div>
          )}
          {!isLoading && messages && messages.length > 0 ? (
            messages.map(msg => (
              <ChatBubble key={msg.id} message={msg} isCurrentUser={msg.authorId === user?.id} />
            ))
          ) : !isLoading && (
            <div className="flex h-full items-center justify-center text-muted-foreground">
                Start the conversation.
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        <div className="p-4 border-t bg-background">
          <form onSubmit={handleSendMessage} className="flex items-center gap-2">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              autoComplete="off"
            />
            <Button type="submit" size="icon" disabled={!newMessage.trim()}>
              <Send className="h-4 w-4" />
              <span className="sr-only">Send</span>
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
    
