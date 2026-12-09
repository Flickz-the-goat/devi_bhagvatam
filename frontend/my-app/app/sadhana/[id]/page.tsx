"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
} from "@/components/ui/card";

import Timer from "@/my_components/Timer";
import { sadhana_items_details } from "../sadhana_items";
import { CompassWidget } from "@/my_components/CompassWidget";

export default function SadhanaItemPage() {
  const { id } = useParams<{ id: string }>();
  const [currentStep, setCurrentStep] = useState(0);

  const sadhana = sadhana_items_details[id];

  if (!sadhana) {
    return (
      <div className="p-6 text-center">
        Sadhana not found.
      </div>
    );
  }

  const totalSteps = sadhana.steps.length;
  const completed = currentStep >= totalSteps;
  const step = sadhana.steps[currentStep];

  const progress = completed
    ? 100
    : (currentStep / totalSteps) * 100;

  return (
    <main className="mx-auto w-full max-w-md space-y-8 px-4 py-8">
      {/* Sadhana information */}
      <section className="space-y-2">
      <div className="flex gap-4">

      <Link href="/sadhana" className="text-lg">
        <Button size="icon" variant={"outline"}>
            <ArrowLeft className="size-4" />
        </Button>
      </Link>
        <h1 className="text-2xl font-semibold tracking-tight">
          {sadhana.name}
        </h1>

        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {sadhana.desc}
        </p>
      </section>

      {/* Progress */}
      <section className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">Progress</span>

          <span className="text-muted-foreground">
            {currentStep} / {totalSteps} completed
          </span>
        </div>

        <Progress value={progress} />
      </section>

      {/* Current step */}
      {completed ? (
      <Card className="overflow-hidden rounded-3xl border border-border/60 bg-card py-0 shadow-sm">
        <CardContent className="flex flex-col items-center gap-5 px-6 py-12 text-center">
          <div className="flex size-16 items-center justify-center rounded-full bg-primary/10">
            <CheckCircle2 className="size-8 text-primary" />
          </div>

          <div className="space-y-1.5">
            <h2 className="text-xl font-semibold tracking-tight">
              Sadhana Complete
            </h2>
            <p className="text-sm text-muted-foreground">
              You have completed all {totalSteps} steps.
            </p>
          </div>

          <Button variant="outline" className="rounded-full px-6">
            <Link href="/sadhana">
              Return to Sadhana
            </Link>
          </Button>
        </CardContent>
      </Card>
      ) : (
        <Card key={currentStep} className="overflow-hidden rounded-3xl border border-border/60 bg-card py-0 shadow-sm">
          <CardHeader className="gap-3 px-6 pt-6 pb-4">
            <div className="flex w-fit items-center rounded-full bg-muted px-3 py-1">
              <p className="text-xs font-medium text-muted-foreground">
                STEP {currentStep + 1} OF {totalSteps}
              </p>
            </div>

            <CardTitle className="text-2xl font-semibold tracking-tight">
              {step.name}
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-6 px-6 pb-6">
            <p className="whitespace-pre-line text-[15px] leading-7 text-muted-foreground">
              {step.action}
            </p>

            {step.timers && (
              <Timer minutes={step.timers} />
            )}

            {step.count && (
              <div className="flex flex-col items-center gap-2 rounded-2xl bg-muted/60 px-6 py-7">
                <p className="text-4xl font-semibold tabular-nums tracking-tight">
                  {step.count}
                </p>

                <p className="text-xs font-medium text-muted-foreground">
                  Repetitions
                </p>
              </div>
            )}

            {
              step.compass && (
                <CompassWidget />
              )
            }
          </CardContent>

          <CardFooter className="gap-3 border-t border-border/50 bg-muted/20 px-6 py-4 justify-between">
            <Button
              variant="outline"
              size="icon"
              className="size-12 rounded-full"
              disabled={currentStep === 0}
              onClick={() => setCurrentStep(prev => prev - 1)}
            >
              <ChevronLeft className="size-8" />
            </Button>

            <Button
              className="size-12 rounded-full"
              onClick={() => setCurrentStep(prev => prev + 1)}
            >
            <ChevronRight className="size-8"/>
            </Button>
          </CardFooter>
        </Card>
      )}
    </main>
  );
}
