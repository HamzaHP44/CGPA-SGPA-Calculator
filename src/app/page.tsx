import { CgpaCalculator } from '@/components/CgpaCalculator';
import { SgpaCalculator } from '@/components/SgpaCalculator';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calculator, GraduationCap } from 'lucide-react';

export default function Home() {
  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 sm:p-8 font-body">
      <div className="w-full max-w-4xl space-y-8">
        <header className="text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-primary font-headline tracking-tight">
            SGPA & CGPA Calculator
          </h1>
          <p className="mt-3 text-lg text-foreground/80 max-w-2xl mx-auto">
            Calculate your academic performance and get AI-powered tips to improve your grades.
          </p>
        </header>

        <Tabs defaultValue="sgpa" className="w-full">
          <TabsList className="grid w-full grid-cols-2 h-12">
            <TabsTrigger value="sgpa" className="text-base">
              <Calculator className="mr-2 h-5 w-5" />
              SGPA Calculator
            </TabsTrigger>
            <TabsTrigger value="cgpa" className="text-base">
              <GraduationCap className="mr-2 h-5 w-5" />
              CGPA Calculator
            </TabsTrigger>
          </TabsList>
          <TabsContent value="sgpa">
            <Card className="mt-6 border-2 border-primary/20 shadow-lg">
              <SgpaCalculator />
            </Card>
          </TabsContent>
          <TabsContent value="cgpa">
            <Card className="mt-6 border-2 border-primary/20 shadow-lg">
              <CgpaCalculator />
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
