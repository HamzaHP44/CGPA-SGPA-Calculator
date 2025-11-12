// @/lib/types.ts

export type Course = {
  id: string;
  name: string;
  credits: number | null;
  grade: number | null;
};

export type Semester = {
  id:string;
  semesterNumber: number;
  courses: Course[];
  sgpa?: number | null;
};
