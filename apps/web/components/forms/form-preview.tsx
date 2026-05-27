"use client";

import { Star } from "lucide-react";

import type { BuilderField } from "~/components/forms/form-types";
import { Checkbox } from "~/components/ui/checkbox";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";

interface FormPreviewProps {
  title: string;
  description?: string | null;
  fields: BuilderField[];
}

export function FormPreview({ title, description, fields }: FormPreviewProps) {
  return (
    <div className="rounded-[2rem] border bg-card/85 p-4 shadow-xl backdrop-blur-xl sm:p-6">
      <div className="rounded-[1.5rem] border bg-background/80 p-5">
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.2em] text-muted-foreground">Respondent preview</p>
        <h2 className="text-2xl font-semibold tracking-tight">{title || "Untitled form"}</h2>
        {description ? <p className="mt-2 text-sm text-muted-foreground">{description}</p> : null}
      </div>
      <div className="mt-6 space-y-5">
        {fields.length ? (
          fields.map((field) => (
            <div key={field.clientId} className="space-y-3 rounded-2xl border bg-background/70 p-5">
              <Label>
                {field.label || "Untitled field"}
                {field.required ? <span className="text-destructive"> *</span> : null}
              </Label>
              {renderPreviewField(field)}
            </div>
          ))
        ) : (
          <div className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
            Add fields to preview the respondent experience.
          </div>
        )}
      </div>
    </div>
  );
}

function renderPreviewField(field: BuilderField) {
  switch (field.type) {
    case "textarea":
      return <Textarea placeholder={field.placeholder ?? undefined} disabled />;
    case "select":
      return (
        <select
          disabled
          className="h-11 w-full rounded-2xl border bg-background px-4 text-sm text-muted-foreground"
        >
          <option>{field.placeholder || "Choose an option"}</option>
          {field.options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      );
    case "checkbox":
      return (
        <div className="space-y-2">
          {field.options.map((option) => (
            <label key={option} className="flex items-center gap-2 text-sm text-muted-foreground">
              <Checkbox disabled />
              {option}
            </label>
          ))}
        </div>
      );
    case "rating":
      return (
        <div className="flex gap-1 text-muted-foreground">
          {Array.from({ length: 5 }).map((_, index) => (
            <Star key={index} className="size-5" aria-hidden="true" />
          ))}
        </div>
      );
    case "date":
      return <Input type="date" disabled />;
    case "number":
      return <Input type="number" placeholder={field.placeholder ?? undefined} disabled />;
    case "email":
      return <Input type="email" placeholder={field.placeholder ?? undefined} disabled />;
    case "text":
    default:
      return <Input placeholder={field.placeholder ?? undefined} disabled />;
  }
}
