// @/components/CgpaCalculator.tsx
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { MinusCircle, PlusCircle } from 'lucide-react';
import { useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import * as z from 'zod';
import { GpaResult } from '@/components/GpaResult';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from './ui/separator';

const courseSchema = z.object({
  name: z.string().optional(),
  credits: z.coerce
    .number({ invalid_type_error: 'Required' })
    .min(0.5, 'Min 0.5')
    .max(6, 'Max 6'),
  grade: z.coerce
    .number({ invalid_type_error: 'Required' })
    .min(0, 'Min 0')
    .max(4, 'Max 4'),
});

const semesterSchema = z.object({
  courses: z.array(courseSchema).min(1, 'Add at least one course.'),
});

const formSchema = z.object({
  semesters: z.array(semesterSchema).min(1, 'Add at least one semester.'),
});

type FormValues = z.infer<typeof formSchema>;

export function CgpaCalculator() {
  const [cgpa, setCgpa] = useState<number | null>(null);
  const [sgpas, setSgpas] = useState<(number | null)[]>([]);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      semesters: Array.from({ length: 1 }, () => ({
        courses: [{ name: '', credits: 0, grade: 0 }],
      })),
    },
  });

  const {
    fields: semesterFields,
    append,
    remove,
  } = useFieldArray({
    control: form.control,
    name: 'semesters',
  });

  const handleNumSemestersChange = (value: string) => {
    const num = parseInt(value, 10);
    const currentNum = semesterFields.length;

    if (num > currentNum) {
      const diff = num - currentNum;
      for (let i = 0; i < diff; i++) {
        append({ courses: [{ name: '', credits: 0, grade: 0 }] });
      }
    } else if (num < currentNum) {
      const diff = currentNum - num;
      const indicesToRemove = Array.from({ length: diff }, (_, i) => currentNum - 1 - i);
      remove(indicesToRemove);
    }
    
    form.clearErrors('semesters');
    setCgpa(null);
    setSgpas([]);
  };

  const onSubmit = (data: FormValues) => {
    let totalCreditsAllSemesters = 0;
    let weightedGpaSumAllSemesters = 0;
    const semesterGPAs: (number | null)[] = [];

    data.semesters.forEach(semester => {
      const totalCredits = semester.courses.reduce(
        (acc, course) => acc + (course.credits || 0),
        0
      );
      const weightedGpaSum = semester.courses.reduce(
        (acc, course) => acc + (course.credits || 0) * (course.grade || 0),
        0
      );

      if (totalCredits > 0) {
        semesterGPAs.push(weightedGpaSum / totalCredits);
        totalCreditsAllSemesters += totalCredits;
        weightedGpaSumAllSemesters += weightedGpaSum;
      } else {
        semesterGPAs.push(null);
      }
    });

    setSgpas(semesterGPAs);

    if (totalCreditsAllSemesters > 0) {
      setCgpa(weightedGpaSumAllSemesters / totalCreditsAllSemesters);
    } else {
      setCgpa(0);
    }
  };
  
  const handleFormChange = () => {
    if (cgpa !== null) {
        setCgpa(null);
        setSgpas([]);
    }
  }

  return (
    <>
      <CardHeader>
        <CardTitle className="text-2xl">CGPA Calculator</CardTitle>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} onChange={handleFormChange}>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-4">
              <Label htmlFor="num-semesters" className="text-md">Number of Semesters</Label>
              <Select
                onValueChange={handleNumSemestersChange}
                defaultValue={semesterFields.length.toString()}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Select semesters" />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 12 }, (_, i) => i + 1).map(num => (
                    <SelectItem key={num} value={num.toString()}>
                      {num} Semester{num > 1 ? 's' : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Separator />
            <Accordion type="multiple" className="w-full" defaultValue={['semester-0']}>
              {semesterFields.map((semesterField, semesterIndex) => (
                <SemesterForm
                  key={semesterField.id}
                  semesterIndex={semesterIndex}
                  form={form}
                />
              ))}
            </Accordion>
            {form.formState.errors.semesters?.root?.message && (
               <FormMessage>{form.formState.errors.semesters.root.message}</FormMessage>
            )}
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button size="lg" type="submit">Calculate CGPA</Button>
          </CardFooter>
        </form>
      </Form>
      {cgpa !== null && <GpaResult cgpa={cgpa} sgpas={sgpas} />}
    </>
  );
}

function SemesterForm({ semesterIndex, form }: { semesterIndex: number, form: any }) {
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: `semesters.${semesterIndex}.courses`,
  });

  return (
    <AccordionItem value={`semester-${semesterIndex}`}>
      <AccordionTrigger className="text-lg">
        Semester {semesterIndex + 1}
      </AccordionTrigger>
      <AccordionContent className="p-4 bg-background rounded-b-md">
        <div className="space-y-4">
          {fields.map((courseField, courseIndex) => (
            <div key={courseField.id} className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr_auto] gap-4 items-start p-4 bg-muted/30 rounded-lg">
               <FormField
                  control={form.control}
                  name={`semesters.${semesterIndex}.courses.${courseIndex}.name`}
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
                name={`semesters.${semesterIndex}.courses.${courseIndex}.credits`}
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
                name={`semesters.${semesterIndex}.courses.${courseIndex}.grade`}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Grade (out of 4)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.1" placeholder="e.g., 3.5" {...field} onChange={(e) => field.onChange(e.target.value === '' ? '' : parseFloat(e.target.value))} />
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
                onClick={() => remove(courseIndex)}
                disabled={fields.length <= 1}
              >
                <MinusCircle className="h-5 w-5" />
                 <span className="sr-only">Remove course</span>
              </Button>
            </div>
          ))}
        </div>
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={() => append({ name: '', credits: 0, grade: 0 })}
        >
          <PlusCircle className="mr-2 h-4 w-4" /> Add Course
        </Button>
        {form.formState.errors.semesters?.[semesterIndex]?.courses?.root?.message && (
          <FormMessage className="mt-2">
            {form.formState.errors.semesters?.[semesterIndex]?.courses?.root?.message}
          </FormMessage>
        )}
      </AccordionContent>
    </AccordionItem>
  );
}
