// @/components/AiSuggestions.tsx
"use client";

import { useEffect, useState } from "react";
import { getAiSuggestions } from "@/app/actions";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Loader2, Sparkles } from "lucide-react";

interface AiSuggestionsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sgpa: number;
  cgpa: number;
}

export function AiSuggestions({ open, onOpenChange, sgpa, cgpa }: AiSuggestionsProps) {
  const [suggestions, setSuggestions] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setLoading(true);
      setSuggestions(null);
      const fetchSuggestions = async () => {
        const result = await getAiSuggestions({ sgpa, cgpa });
        setSuggestions(result);
        setLoading(false);
      };
      fetchSuggestions();
    }
  }, [open, sgpa, cgpa]);

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <AlertDialogTitle className="text-xl">Personalized Academic Suggestions</AlertDialogTitle>
          </div>
          <AlertDialogDescription className="pt-2">
            Based on your recent performance, here are some on-campus resources that might be helpful for you.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="py-4 min-h-[100px] flex items-center justify-center">
          {loading && <Loader2 className="animate-spin h-8 w-8 text-primary" />}
          {suggestions && <div className="text-sm text-foreground/90 whitespace-pre-wrap bg-muted p-4 rounded-md w-full">{suggestions}</div>}
        </div>
        <AlertDialogFooter>
          <AlertDialogAction onClick={() => onOpenChange(false)}>Got it!</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
