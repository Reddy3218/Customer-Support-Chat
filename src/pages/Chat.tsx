import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { ConversationList } from "@/components/chat/ConversationList";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useChat } from "@/hooks/useChat";
import { useConversations } from "@/hooks/useConversations";
import { LogOut, Settings, Menu, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Chat() {
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, isAdmin, signOut, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();

  const {
    conversations,
    isLoading: conversationsLoading,
    createConversation,
    deleteConversation,
  } = useConversations(user?.id);

  const {
    messages,
    isLoading: chatLoading,
    isStreaming,
    sendMessage,
    loadMessages,
    setMessages,
  } = useChat(selectedConversationId);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (selectedConversationId) {
      loadMessages(selectedConversationId);
    } else {
      setMessages([]);
    }
  }, [selectedConversationId, loadMessages, setMessages]);

  const handleNewConversation = async () => {
    const conv = await createConversation();
    if (conv) {
      setSelectedConversationId(conv.id);
      setIsSidebarOpen(false);
    }
  };

  const handleDeleteConversation = async (id: string) => {
    const success = await deleteConversation(id);
    if (success && selectedConversationId === id) {
      setSelectedConversationId(null);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Mobile sidebar toggle */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-4 left-4 z-50 md:hidden"
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
      >
        {isSidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {/* Sidebar */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-40 w-72 bg-card border-r border-border transform transition-transform duration-200 md:relative md:translate-x-0",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center gap-3 p-4 border-b border-border">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <span className="text-lg font-bold text-primary-foreground">S</span>
            </div>
            <div>
              <h1 className="font-semibold text-foreground">Support Chat</h1>
              <p className="text-xs text-muted-foreground">{user?.email}</p>
            </div>
          </div>

          {/* Conversations */}
          <div className="flex-1 overflow-hidden">
            <ConversationList
              conversations={conversations}
              selectedId={selectedConversationId ?? undefined}
              onSelect={(id) => {
                setSelectedConversationId(id);
                setIsSidebarOpen(false);
              }}
              onNew={handleNewConversation}
              onDelete={handleDeleteConversation}
            />
          </div>

          {/* Footer */}
          <div className="p-4 border-t border-border space-y-2">
            {isAdmin && (
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => navigate("/admin")}
              >
                <Settings className="w-4 h-4 mr-2" />
                Admin Panel
              </Button>
            )}
            <Button
              variant="ghost"
              className="w-full justify-start text-muted-foreground hover:text-destructive"
              onClick={handleSignOut}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>

      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col md:ml-0">
        {selectedConversationId ? (
          <ChatWindow
            messages={messages}
            onSendMessage={sendMessage}
            isLoading={chatLoading}
            isStreaming={isStreaming}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8">
            <div className="w-20 h-20 rounded-2xl gradient-hero flex items-center justify-center mb-6 animate-fade-in">
              <svg
                className="w-10 h-10 text-primary"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2 animate-slide-up">
              Welcome to Support Chat
            </h2>
            <p className="text-muted-foreground text-center max-w-md mb-6 animate-slide-up">
              Start a new conversation to get help from our AI assistant. We're here to answer your questions.
            </p>
            <Button
              variant="gradient"
              size="lg"
              onClick={handleNewConversation}
              className="animate-slide-up"
            >
              Start New Conversation
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
