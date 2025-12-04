import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Trash2, BookOpen } from "lucide-react";
import { format } from "date-fns";

interface KnowledgeEntry {
  id: string;
  title: string;
  content: string;
  category: string;
  created_at: string;
}

interface KnowledgeBaseListProps {
  entries: KnowledgeEntry[];
  onDelete: (id: string) => void;
}

const categoryColors: Record<string, string> = {
  general: "bg-secondary text-secondary-foreground",
  faq: "bg-primary/10 text-primary",
  product: "bg-success/10 text-success",
  billing: "bg-amber-500/10 text-amber-600",
  technical: "bg-purple-500/10 text-purple-600",
  policy: "bg-rose-500/10 text-rose-600",
};

export function KnowledgeBaseList({ entries, onDelete }: KnowledgeBaseListProps) {
  if (entries.length === 0) {
    return (
      <Card className="border-border/50">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <div className="w-16 h-16 rounded-2xl gradient-hero flex items-center justify-center mb-4">
            <BookOpen className="w-8 h-8 text-primary" />
          </div>
          <h3 className="font-semibold text-lg mb-2">No entries yet</h3>
          <p className="text-muted-foreground text-sm text-center max-w-sm">
            Add FAQs and documents to help the AI provide better answers to your customers.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {entries.map((entry) => (
        <Card key={entry.id} className="border-border/50 hover:shadow-soft transition-shadow">
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <CardTitle className="text-base">{entry.title}</CardTitle>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="secondary" className={categoryColors[entry.category] || categoryColors.general}>
                      {entry.category}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(entry.created_at), "MMM d, yyyy")}
                    </span>
                  </div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(entry.id)}
                className="shrink-0 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground line-clamp-3">
              {entry.content}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
