// @/components/SgpaCalculator.tsx
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { MinusCircle, PlusCircle } from 'lucide-react';
import { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import * as z from 'zod';
import { GpaResult } from '@/components/GpaResult';
import { Button } from '@/components/ui/button';
import { CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';

const courseSchema = z.object({
  name: z.string().optional(),
  credits: z.coerce
    .number({ invalid_type_error: 'Required' })
    .min(0.5, 'Must be > 0.5')
    .max(6, 'Must be <= 6'),
  grade: z.coerce
    .number({ invalid_type_error: 'Required' })
    .min(0, 'Must be >= 0')
    .max(10, 'Must be <= 10'),
});

const formSchema = z.object({
  courses: z.array(courseSchema).min(1, 'Please add at least one course.'),
});

type FormValues = z.infer<typeof formSchema>;

export function SgpaCalculator() {
  const [sgpa, setSgpa] = useState<number | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      courses: [{ name: '', credits: 0, grade: 0 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'courses',
  });

  const onSubmit = (data: FormValues) => {
    const totalCredits = data.courses.reduce((acc, course) => acc + (course.credits || 0), 0);
    const weightedGpaSum = data.courses.reduce(
      (acc, course) => acc + (course.credits || 0) * (course.grade || 0),
      0
    );

    if (totalCredits === 0) {
      setSgpa(0);
      return;
    }
    const calculatedSgpa = weightedGpaSum / totalCredits;
    setSgpa(calculatedSgpa);
  };
  
  const handleFormChange = () => {
    if (sgpa !== null) {
      setSgpa(null);
    }
  }

  return (
    <>
      <CardHeader>
        <CardTitle className="text-2xl">SGPA Calculator</CardTitle>
        <CardDescription>Calculate your Semester Grade Point Average.</CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} onChange={handleFormChange}>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              {fields.map((field, index) => (
                <div
                  key={field.id}
                  className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr_auto] gap-4 items-start p-4 bg-muted/30 rounded-lg"
                >
                  <FormField
                    control={form.control}
                    name={`courses.${index}.name`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Course Name (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Data Structures" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`courses.${index}.credits`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Credits</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.5" placeholder="e.g., 3" {...field} onChange={(e) => field.onChange(e.target.value === '' ? '' : parseFloat(e.target.value))} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`courses.${index}.grade`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Grade (out of 10)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.1" placeholder="e.g., 8.5" {...field} onChange={(e) => field.onChange(e.target.value === '' ? '' : parseFloat(e.target.value))} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="mt-8 text-destructive hover:text-destructive"
                    onClick={() => remove(index)}
                    disabled={fields.length <= 1}
                  >
                    <MinusCircle className="h-5 w-5" />
                    <span className="sr-only">Remove course</span>
                  </Button>
                </div>
              ))}
            </div>
            {form.formState.errors.courses && !form.formState.errors.courses[0] && (
               <FormMessage>{form.formState.errors.courses.root?.message}</FormMessage>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={() => append({ name: '', credits: 0, grade: 0 })}
            >
              <PlusCircle className="mr-2 h-4 w-4" /> Add Course
            </Button>
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button size="lg" type="submit">
              Calculate SGPA
            </Button>
          </CardFooter>
        </form>
      </Form>
      {sgpa !== null && <GpaResult sgpa={sgpa} />}
    </>
  );
}
