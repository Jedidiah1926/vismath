import type { ComponentType } from "react";
import { Fractions } from "./Fractions";
import { PrimeFactors } from "./PrimeFactors";

export interface Lesson { id: string; title: string; summary: string; Component: ComponentType }

export const lessons: Lesson[] = [
  { id: "fractions", title: "분수", summary: "분자와 분모를 움직이며 분수의 크기를 눈으로 본다.", Component: Fractions },
  { id: "primes", title: "소인수분해", summary: "수를 소수들의 곱으로 쪼개 블록으로 확인한다.", Component: PrimeFactors },
];
