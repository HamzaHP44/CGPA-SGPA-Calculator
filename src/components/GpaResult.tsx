// @/components/GpaResult.tsx
"use client";

import { useEffect, useState } from "react";
import { AiSuggestions } from "./AiSuggestions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "./ui/separator";

interface GpaResultProps {
  sgpa?: number | null;
  cgpa?: number | null;
  sgpas?: (number | null)[];
}

export function GpaResult({ sgpa, cgpa, sgpas }: GpaResultProps) {
  const [showAiSuggestions, setShowAiSuggestions] = useState(false);

  // Determine the final SGPA and CGPA for AI check.
  // For SGPA calc, use the sgpa for both.
  // For CGPA calc, use the latest sgpa and the final cgpa.
  const finalSgpaForAI = sgpa !== undefined ? sgpa : (sgpas && sgpas.length > 0 ? sgpas[sgpas.length-1] : 0);
  const finalCgpaForAI = cgpa !== undefined ? cgpa : (sgpa || 0);

  useEffect(() => {
    // Only show suggestions if a calculation has been performed
    const hasSgpa = sgpa !== null && sgpa !== undefined;
    const hasCgpa = cgpa !== null && cgpa !== undefined;
    
    if (hasSgpa || hasCgpa) {
      if ((finalSgpaForAI !== null && finalSgpaForAI < 2.0) || (finalCgpaForAI !== null && finalCgpaForAI < 2.0)) {
        const timer = setTimeout(() => setShowAiSuggestions(true), 1000);
        return () => clearTimeout(timer);
      }
    }
    
    setShowAiSuggestions(false);
  }, [sgpa, cgpa, sgpas, finalSgpaForAI, finalCgpaForAI]);

  const renderResult = (label: string, value: number | null | undefined) => (
    <div className="flex flex-col items-center">
      <p className="text-lg text-muted-foreground">{label}</p>
      <p className="text-6xl font-bold text-primary tracking-tighter">
        {value?.toFixed(2) ?? 'N/A'}
      </p>
    </div>
  );

  return (
    <>
      <div className="p-6 pt-0">
        <Card className="bg-muted/50 border-accent shadow-inner">
          <CardHeader>
            <CardTitle className="text-center text-2xl text-foreground/80">
              Calculation Result
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex justify-around items-center">
              {sgpa !== null && sgpa !== undefined && renderResult("Your SGPA", sgpa)}
              {cgpa !== null && cgpa !== undefined && renderResult("Your CGPA", cgpa)}
            </div>
            
            {sgpas && sgpas.length > 0 && (
              <>
                <Separator />
                <div className="space-y-2">
                   <h4 className="text-center font-medium text-muted-foreground">Semester Breakdown</h4>
                   <div className="flex flex-wrap justify-center gap-4">
                     {sgpas.map((s, i) => s !== null && (
                       <div key={i} className="flex flex-col items-center p-2 bg-background rounded-lg">
                          <span className="text-xs font-semibold text-muted-foreground">SEM {i+1}</span>
                          <span className="text-lg font-bold text-primary">{s.toFixed(2)}</span>
                       </div>
                     ))}
                   </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
      <AiSuggestions 
        open={showAiSuggestions} 
        onOpenChange={setShowAiSuggestions} 
        sgpa={finalSgpaForAI ?? 0}
        cgpa={finalCgpaForAI ?? 0}
      />
    </>
  );
}
