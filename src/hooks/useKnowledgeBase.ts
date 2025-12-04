import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface KnowledgeEntry {
  id: string;
  title: string;
  content: string;
  category: string;
  created_at: string;
}

export function useKnowledgeBase() {
  const [entries, setEntries] = useState<KnowledgeEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const loadEntries = useCallback(async () => {
    const { data, error } = await supabase
      .from("knowledge_base")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error loading knowledge base:", error);
      toast({
        title: "Error",
        description: "Failed to load knowledge base",
        variant: "destructive",
      });
    } else {
      setEntries(data || []);
    }
    setIsLoading(false);
  }, [toast]);

  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  const addEntry = useCallback(
    async (data: { title: string; content: string; category: string }) => {
      const { data: newEntry, error } = await supabase
        .from("knowledge_base")
        .insert(data)
        .select()
        .single();

      if (error) {
        console.error("Error adding entry:", error);
        toast({
          title: "Error",
          description: "Failed to add entry",
          variant: "destructive",
        });
        return null;
      }

      setEntries((prev) => [newEntry, ...prev]);
      toast({
        title: "Success",
        description: "Knowledge base entry added successfully",
      });
      return newEntry;
    },
    [toast]
  );

  const deleteEntry = useCallback(
    async (id: string) => {
      const { error } = await supabase
        .from("knowledge_base")
        .delete()
        .eq("id", id);

      if (error) {
        console.error("Error deleting entry:", error);
        toast({
          title: "Error",
          description: "Failed to delete entry",
          variant: "destructive",
        });
        return false;
      }

      setEntries((prev) => prev.filter((e) => e.id !== id));
      toast({
        title: "Success",
        description: "Entry deleted successfully",
      });
      return true;
    },
    [toast]
  );

  return {
    entries,
    isLoading,
    addEntry,
    deleteEntry,
    refreshEntries: loadEntries,
  };
}
