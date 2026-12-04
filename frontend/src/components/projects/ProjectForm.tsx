"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ProjectInput } from "@/types/project";

const steps = [
  "Project basics",
  "Audience & content",
  "Platform & format",
  "Creative direction",
  "Review",
] as const;

interface ProjectFormProps {
  initial?: ProjectInput;
  workspaceId: string;
  submitLabel: string;
  error: string | null;
  isSubmitting: boolean;
  onSubmit: (data: ProjectInput) => Promise<void>;
  cancelHref: string;
}

export function ProjectForm({
  initial,
  workspaceId,
  submitLabel,
  error,
  isSubmitting,
  onSubmit,
  cancelHref,
}: ProjectFormProps) {
  const [step, setStep] = useState(0);
  const [stepError, setStepError] = useState<string | null>(null);
  const [values, setValues] = useState<ProjectInput>(
    initial ?? {
      workspace: workspaceId,
      name: "",
      description: "",
      niche: "",
      target_audience: "",
      content_objective: "",
      platform: "tiktok",
      video_format: "short_form",
      language: "English",
      tone_of_voice: "",
      content_style: "",
      topic: "",
      call_to_action: "",
      keywords: [],
      target_duration_seconds: 30,
      aspect_ratio: "9:16",
      video_type: "organic",
      complexity: "standard",
      status: "draft",
    },
  );
  const [keywords, setKeywords] = useState(initial?.keywords.join(", ") ?? "");

  function update<K extends keyof ProjectInput>(key: K, value: ProjectInput[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function validateStep(index: number): string | null {
    if (index === 0) {
      if (!values.name.trim()) return "Project name is required.";
      if (!values.topic.trim()) return "Topic or main idea is required.";
    }
    if (index === 1) {
      if (!values.niche.trim()) return "Content niche is required.";
      if (!values.target_audience.trim()) return "Target audience is required.";
      if (!values.content_objective.trim()) return "Content objective is required.";
    }
    if (index === 2) {
      if (
        values.target_duration_seconds < 5 ||
        values.target_duration_seconds > 600
      ) {
        return "Duration must be between 5 and 600 seconds.";
      }
      if (!values.aspect_ratio.trim()) return "Aspect ratio is required.";
    }
    if (index === 3) {
      if (!values.language.trim()) return "Language is required.";
    }
    return null;
  }

  function next() {
    const message = validateStep(step);
    setStepError(message);
    if (!message) setStep((current) => Math.min(current + 1, steps.length - 1));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const currentError = validateStep(step);
    if (currentError) {
      setStepError(currentError);
      return;
    }
    await onSubmit({
      ...values,
      workspace: workspaceId,
      keywords: keywords
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 20),
    });
  }

  const fieldClass =
    "mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-white outline-none transition focus:border-violet-400";
  const labelClass = "block text-sm font-medium text-white/75";

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="grid grid-cols-5 gap-2" aria-label="Project creation progress">
        {steps.map((label, index) => (
          <div key={label}>
            <div
              className={`h-1 rounded-full ${
                index <= step ? "bg-violet-500" : "bg-white/10"
              }`}
            />
            <span className="mt-2 hidden text-[11px] text-white/35 sm:block">
              {index + 1}. {label}
            </span>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-white/8 bg-white/[0.025] p-5 sm:p-7">
        <p className="text-sm font-medium text-violet-300">Step {step + 1} of 5</p>
        <h2 className="mt-1 text-xl font-semibold text-white">{steps[step]}</h2>

        {step === 0 && (
          <div className="mt-6 space-y-5">
            <label className={labelClass}>
              Project name
              <input
                value={values.name}
                onChange={(event) => update("name", event.target.value)}
                maxLength={255}
                className={fieldClass}
                placeholder="Product launch teaser"
                autoFocus
              />
            </label>
            <label className={labelClass}>
              Description
              <textarea
                value={values.description}
                onChange={(event) => update("description", event.target.value)}
                rows={3}
                className={`${fieldClass} resize-y`}
                placeholder="What is this project about?"
              />
            </label>
            <label className={labelClass}>
              Topic or main idea
              <textarea
                value={values.topic}
                onChange={(event) => update("topic", event.target.value)}
                rows={4}
                className={`${fieldClass} resize-y`}
                placeholder="Describe the core idea the video should communicate."
              />
            </label>
          </div>
        )}

        {step === 1 && (
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <label className={labelClass}>
              Content niche
              <input
                value={values.niche}
                onChange={(event) => update("niche", event.target.value)}
                className={fieldClass}
                placeholder="Creator productivity"
              />
            </label>
            <label className={labelClass}>
              Content objective
              <input
                value={values.content_objective}
                onChange={(event) =>
                  update("content_objective", event.target.value)
                }
                className={fieldClass}
                placeholder="Build awareness"
              />
            </label>
            <label className={`${labelClass} sm:col-span-2`}>
              Target audience
              <textarea
                value={values.target_audience}
                onChange={(event) => update("target_audience", event.target.value)}
                rows={3}
                className={`${fieldClass} resize-y`}
                placeholder="Who should care about this content?"
              />
            </label>
            <label className={`${labelClass} sm:col-span-2`}>
              Keywords
              <input
                value={keywords}
                onChange={(event) => setKeywords(event.target.value)}
                className={fieldClass}
                placeholder="productivity, creators, workflow"
              />
              <span className="mt-1 block text-xs font-normal text-white/35">
                Separate up to 20 keywords with commas.
              </span>
            </label>
          </div>
        )}

        {step === 2 && (
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <SelectField
              label="Platform"
              value={values.platform}
              onChange={(value) => update("platform", value)}
              options={[
                ["tiktok", "TikTok"],
                ["instagram_reels", "Instagram Reels"],
                ["youtube_shorts", "YouTube Shorts"],
                ["platform_independent", "Platform Independent"],
              ]}
            />
            <SelectField
              label="Video format"
              value={values.video_format}
              onChange={(value) => update("video_format", value)}
              options={[
                ["short_form", "Short-form"],
                ["story", "Story"],
                ["carousel", "Carousel"],
                ["explainer", "Explainer"],
              ]}
            />
            <label className={labelClass}>
              Target duration (seconds)
              <input
                type="number"
                min={5}
                max={600}
                value={values.target_duration_seconds}
                onChange={(event) =>
                  update("target_duration_seconds", Number(event.target.value))
                }
                className={fieldClass}
              />
            </label>
            <SelectField
              label="Aspect ratio"
              value={values.aspect_ratio}
              onChange={(value) => update("aspect_ratio", value)}
              options={[
                ["9:16", "9:16 Vertical"],
                ["1:1", "1:1 Square"],
                ["16:9", "16:9 Landscape"],
              ]}
            />
            <SelectField
              label="Video type"
              value={values.video_type}
              onChange={(value) => update("video_type", value)}
              options={[
                ["organic", "Organic Content"],
                ["ad", "Advertisement"],
                ["educational", "Educational"],
                ["entertainment", "Entertainment"],
                ["product", "Product Showcase"],
              ]}
            />
            <SelectField
              label="Complexity"
              value={values.complexity}
              onChange={(value) => update("complexity", value)}
              options={[
                ["simple", "Simple"],
                ["standard", "Standard"],
                ["advanced", "Advanced"],
              ]}
            />
          </div>
        )}

        {step === 3 && (
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <label className={labelClass}>
              Language
              <input
                value={values.language}
                onChange={(event) => update("language", event.target.value)}
                className={fieldClass}
              />
            </label>
            <label className={labelClass}>
              Tone of voice
              <input
                value={values.tone_of_voice}
                onChange={(event) => update("tone_of_voice", event.target.value)}
                className={fieldClass}
                placeholder="Authentic, energetic, expert"
              />
            </label>
            <label className={labelClass}>
              Content style
              <input
                value={values.content_style}
                onChange={(event) => update("content_style", event.target.value)}
                className={fieldClass}
                placeholder="Talking head, product demo"
              />
            </label>
            <SelectField
              label="Status"
              value={values.status}
              onChange={(value) => update("status", value)}
              options={[
                ["draft", "Draft"],
                ["planning", "Planning"],
                ["script_ready", "Script Ready"],
                ["in_production", "In Production"],
                ["completed", "Completed"],
                ["archived", "Archived"],
              ]}
            />
            <label className={`${labelClass} sm:col-span-2`}>
              Call to action
              <input
                value={values.call_to_action}
                onChange={(event) => update("call_to_action", event.target.value)}
                className={fieldClass}
                placeholder="Follow, comment, or try the product"
              />
            </label>
          </div>
        )}

        {step === 4 && (
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <ReviewItem label="Project" value={values.name} />
            <ReviewItem label="Status" value={values.status.replaceAll("_", " ")} />
            <ReviewItem label="Platform" value={values.platform.replaceAll("_", " ")} />
            <ReviewItem label="Duration" value={`${values.target_duration_seconds}s`} />
            <ReviewItem label="Niche" value={values.niche} />
            <ReviewItem label="Objective" value={values.content_objective} />
            <ReviewItem label="Audience" value={values.target_audience} wide />
            <ReviewItem label="Topic" value={values.topic} wide />
            <ReviewItem label="Language" value={values.language} />
            <ReviewItem label="Tone" value={values.tone_of_voice || "Not specified"} />
            <ReviewItem label="Style" value={values.content_style || "Not specified"} />
            <ReviewItem label="Call to action" value={values.call_to_action || "Not specified"} />
            <ReviewItem label="Keywords" value={keywords || "None"} wide />
          </div>
        )}

        {(stepError || error) && (
          <p role="alert" className="mt-5 rounded-lg border border-red-400/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {stepError ?? error}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href={cancelHref} className="text-sm font-medium text-white/50 hover:text-white">
          Cancel
        </Link>
        <div className="flex gap-3">
          {step > 0 && (
            <button
              type="button"
              onClick={() => {
                setStepError(null);
                setStep((current) => current - 1);
              }}
              disabled={isSubmitting}
              className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold text-white/70"
            >
              Back
            </button>
          )}
          {step < steps.length - 1 ? (
            <button
              type="button"
              onClick={next}
              className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500"
            >
              Continue
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-50"
            >
              {isSubmitting ? "Saving..." : submitLabel}
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

function SelectField<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: [T, string][];
}) {
  return (
    <label className="block text-sm font-medium text-white/75">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className="mt-2 w-full rounded-xl border border-white/10 bg-[#151522] px-4 py-3 text-white outline-none focus:border-violet-400"
      >
        {options.map(([option, text]) => (
          <option key={option} value={option}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

function ReviewItem({
  label,
  value,
  wide,
}: {
  label: string;
  value: string;
  wide?: boolean;
}) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <dt className="text-xs uppercase tracking-wider text-white/30">{label}</dt>
      <dd className="mt-1 whitespace-pre-wrap text-sm capitalize text-white/75">
        {value}
      </dd>
    </div>
  );
}
