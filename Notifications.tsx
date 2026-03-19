import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Bell, MessageSquare, Heart, UserPlus, Trash2 } from "lucide-react";
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  doc, 
  deleteDoc,
  updateDoc
} from "firebase/firestore";
import { db, auth, handleFirestoreError, OperationType } from "../firebase";

interface Notification {
  id: string;
  type: "like" | "comment" | "follow";
  fromId: string;
  fromName: string;
  postId?: string;
  isRead: boolean;
  createdAt: any;
}

export default function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, "notifications"),
      where("userId", "==", auth.currentUser.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setNotifications(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Notification[]);
      setLoading(false);
      
      // Mark as read
      snapshot.docs.forEach(async (docSnap) => {
        if (!docSnap.data().isRead) {
          await updateDoc(doc(db, "notifications", docSnap.id), { isRead: true });
        }
      });
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "notifications");
    });

    return () => unsubscribe();
  }, []);

  const deleteNotification = async (id: string) => {
    try {
      await deleteDoc(doc(db, "notifications", id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `notifications/${id}`);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "like": return <Heart size={16} className="text-pink-500" />;
      case "comment": return <MessageSquare size={16} className="text-blue-500" />;
      case "follow": return <UserPlus size={16} className="text-brand" />;
      default: return <Bell size={16} />;
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold tracking-tighter flex items-center gap-3">
          <Bell className="text-brand" /> Notifications
        </h1>
        <p className="text-zinc-500 font-mono text-xs uppercase tracking-widest">
          {notifications.length} Total Alerts
        </p>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-12 text-zinc-500 font-mono text-xs uppercase tracking-widest">
            Loading alerts...
          </div>
        ) : notifications.length > 0 ? (
          notifications.map((notif) => (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              key={notif.id}
              className={`bg-paper border ${notif.isRead ? 'border-line' : 'border-brand/30'} p-4 rounded-2xl flex items-center gap-4 group transition-all`}
            >
              <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-line flex items-center justify-center">
                {getIcon(notif.type)}
              </div>
              
              <div className="flex-1">
                <p className="text-sm">
                  <span className="font-bold text-zinc-100">{notif.fromName}</span>
                  <span className="text-zinc-400">
                    {notif.type === "like" && " liked your post"}
                    {notif.type === "comment" && " commented on your post"}
                    {notif.type === "follow" && " started following you"}
                  </span>
                </p>
                <p className="text-[10px] text-zinc-600 font-mono mt-1">
                  {notif.createdAt?.toDate().toLocaleString() || "Just now"}
                </p>
              </div>

              <button 
                onClick={() => deleteNotification(notif.id)}
                className="opacity-0 group-hover:opacity-100 p-2 text-zinc-600 hover:text-red-500 transition-all"
              >
                <Trash2 size={16} />
              </button>
            </motion.div>
          ))
        ) : (
          <div className="text-center py-20 bg-zinc-900/30 rounded-3xl border border-dashed border-line">
            <Bell size={48} className="mx-auto text-zinc-800 mb-4" />
            <p className="text-zinc-500 font-mono text-xs uppercase tracking-widest">
              No notifications yet.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
