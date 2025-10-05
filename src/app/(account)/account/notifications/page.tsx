
'use client';

import { useAuth } from '@/context/auth-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Bell, Loader2 } from 'lucide-react';
import { useFirebase, useCollection, useMemoFirebase } from '@/firebase';
import type { Notification } from '@/lib/types';
import { collection, query, where, orderBy, doc, updateDoc } from 'firebase/firestore';
import React, { useEffect } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

function NotificationItem({ notification, onMarkAsRead }: { notification: Notification, onMarkAsRead: (id: string) => void }) {
  return (
    <div className={cn("flex items-start gap-4 p-4 rounded-lg", !notification.read && "bg-primary/5")}>
      <div className={cn("h-8 w-8 rounded-full flex items-center justify-center bg-muted", !notification.read && "bg-primary/10 text-primary")}>
        <Bell className="h-5 w-5" />
      </div>
      <div className="grid gap-1 flex-1">
        <div className="flex items-center justify-between">
            <p className="font-semibold">{notification.title}</p>
            {!notification.read && <div className="h-2 w-2 rounded-full bg-primary" />}
        </div>
        <p className="text-sm text-muted-foreground">{notification.body}</p>
        <div className="flex items-center gap-4 mt-1">
            <p className="text-xs text-muted-foreground">{new Date(notification.createdAt).toLocaleString()}</p>
            {notification.link && (
                 <Button variant="link" asChild className="p-0 h-auto">
                    <Link href={notification.link}>View Details</Link>
                 </Button>
            )}
        </div>
      </div>
       {!notification.read && (
            <Button variant="ghost" size="sm" onClick={() => onMarkAsRead(notification.id)}>Mark as read</Button>
       )}
    </div>
  )
}

export default function NotificationsPage() {
  const { user, updateUser } = useAuth();
  const { firestore } = useFirebase();

  const notificationsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
        collection(firestore, 'users', user.id, 'notifications'), 
        orderBy('createdAt', 'desc')
    );
  }, [firestore, user]);

  const { data: notifications, isLoading } = useCollection<Notification>(notificationsQuery);
  
  // Effect to clear hasUnreadNotifications flag when page is viewed
  useEffect(() => {
    if (user?.hasUnreadNotifications && notifications && notifications.length > 0) {
        // This is a UI-only update for immediate feedback.
        // A more robust solution might use a Cloud Function to check read status.
        updateUser({ hasUnreadNotifications: false });
    }
  }, [user, notifications, updateUser]);

  const handleMarkAsRead = async (notificationId: string) => {
    if (!firestore || !user) return;
    const notifRef = doc(firestore, 'users', user.id, 'notifications', notificationId);
    await updateDoc(notifRef, { read: true });
  }

  const handleMarkAllRead = async () => {
    if (!firestore || !user || !notifications) return;
    const unread = notifications.filter(n => !n.read);
    const promises = unread.map(n => {
        const notifRef = doc(firestore, 'users', user.id, 'notifications', n.id);
        return updateDoc(notifRef, { read: true });
    });
    await Promise.all(promises);
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
            <CardTitle className="text-2xl">Notifications</CardTitle>
            <CardDescription>Your recent account activity.</CardDescription>
        </div>
        {notifications && notifications.some(n => !n.read) && (
             <Button variant="outline" onClick={handleMarkAllRead}>Mark All as Read</Button>
        )}
      </CardHeader>
      <CardContent className="grid gap-2">
        {isLoading && (
            <div className="flex justify-center items-center h-48">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        )}
        {!isLoading && (!notifications || notifications.length === 0) && (
            <div className="text-center py-12">
                <Bell className="mx-auto h-12 w-12 text-muted-foreground" />
                <p className="mt-4 text-muted-foreground">You have no notifications yet.</p>
            </div>
        )}
        {notifications && notifications.map(notif => (
            <NotificationItem key={notif.id} notification={notif} onMarkAsRead={handleMarkAsRead} />
        ))}
      </CardContent>
    </Card>
  );
}
