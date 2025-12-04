import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { KnowledgeBaseForm } from "@/components/admin/KnowledgeBaseForm";
import { KnowledgeBaseList } from "@/components/admin/KnowledgeBaseList";
import { useAuth } from "@/hooks/useAuth";
import { useKnowledgeBase } from "@/hooks/useKnowledgeBase";
import { ArrowLeft, Shield, Loader2 } from "lucide-react";

export default function Admin() {
  const { user, isAdmin, isLoading: authLoading } = useAuth();
  const { entries, isLoading: entriesLoading, addEntry, deleteEntry } = useKnowledgeBase();
  const [isAdding, setIsAdding] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    } else if (!authLoading && user && !isAdmin) {
      navigate("/chat");
    }
  }, [user, isAdmin, authLoading, navigate]);

  const handleAddEntry = async (data: { title: string; content: string; category: string }) => {
    setIsAdding(true);
    await addEntry(data);
    setIsAdding(false);
  };

  if (authLoading || (!isAdmin && user)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/chat")}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-semibold text-lg text-foreground">Admin Panel</h1>
              <p className="text-xs text-muted-foreground">Manage your knowledge base</p>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Form */}
          <div>
            <KnowledgeBaseForm onSubmit={handleAddEntry} isLoading={isAdding} />
          </div>

          {/* List */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-lg">Knowledge Base Entries</h2>
              <span className="text-sm text-muted-foreground">
                {entries.length} {entries.length === 1 ? "entry" : "entries"}
              </span>
            </div>
            {entriesLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : (
              <KnowledgeBaseList entries={entries} onDelete={deleteEntry} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
