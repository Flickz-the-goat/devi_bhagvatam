"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";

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
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
            <CheckCircle2 className="size-10 text-primary" />

            <h2 className="text-xl font-semibold">
              Sadhana Complete
            </h2>

            <Button variant="outline">
              <Link href="/sadhana">
                Return to Sadhana
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card key={currentStep}>
          <CardHeader>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              Step {currentStep + 1} of {totalSteps}
            </p>

            <CardTitle className="text-xl">
              {step.name}
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-4">
            <p className="whitespace-pre-line text-sm leading-relaxed">
              {step.action}
            </p>

            {step.timers !== null && (
              <Timer minutes={step.timers} />
            )}

            {step.count !== null && (
              <div className="rounded-lg bg-muted p-6 text-center">
                <p className="text-3xl font-semibold tabular-nums">
                  {step.count}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  Repetitions
                </p>
              </div>
            )}
          </CardContent>

          <CardFooter className="flex gap-3">
            <Button
              variant="outline"
              disabled={currentStep === 0}
              onClick={() => setCurrentStep(prev => prev - 1)}
            >
              Previous
            </Button>

            <Button
              className="flex-1"
              onClick={() => setCurrentStep(prev => prev + 1)}
            >
              Done
            </Button>
          </CardFooter>
        </Card>
      )}
    </main>
  );
}
