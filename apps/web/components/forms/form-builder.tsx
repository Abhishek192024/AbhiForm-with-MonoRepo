"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  GripVertical,
  Plus,
  Save,
  Send,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import type { FieldType } from "@repo/validators";

import { FormPreview } from "~/components/forms/form-preview";
import type { BuilderField, BuilderForm } from "~/components/forms/form-types";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Separator } from "~/components/ui/separator";
import { Switch } from "~/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";
import { Textarea } from "~/components/ui/textarea";
import { trpc } from "~/trpc/client";

const fieldTypes: Array<{ value: FieldType; label: string }> = [
  { value: "text", label: "Text" },
  { value: "textarea", label: "Textarea" },
  { value: "email", label: "Email" },
  { value: "number", label: "Number" },
  { value: "select", label: "Select" },
  { value: "checkbox", label: "Checkbox" },
  { value: "rating", label: "Rating" },
  { value: "date", label: "Date" },
];

const optionTypes: FieldType[] = ["select", "checkbox"];

interface FormBuilderProps {
  initialForm?: BuilderForm;
}

export function FormBuilder({ initialForm }: FormBuilderProps) {
  const router = useRouter();
  const utils = trpc.useUtils();
  const [draggedFieldId, setDraggedFieldId] = useState<string | null>(null);
  const [form, setForm] = useState<BuilderForm>(
    initialForm ?? {
      title: "",
      description: "",
      visibility: "private",
      fields: [],
    },
  );

  const sortedFields = useMemo(
    () => [...form.fields].sort((a, b) => a.order - b.order),
    [form.fields],
  );

  const createMutation = trpc.forms.create.useMutation({
    onSuccess(createdForm) {
      toast.success("Draft saved");
      utils.forms.getAllMine.invalidate();
      router.replace(`/dashboard/forms/${createdForm.id}`);
    },
    onError(error) {
      toast.error(error.message);
    },
  });

  const updateMutation = trpc.forms.update.useMutation({
    onSuccess() {
      toast.success("Changes saved");
      utils.forms.getAllMine.invalidate();
      if (form.id) {
        utils.forms.getById.invalidate({ id: form.id });
      }
    },
    onError(error) {
      toast.error(error.message);
    },
  });

  const publishMutation = trpc.forms.publish.useMutation({
    onSuccess() {
      toast.success("Form published");
      setForm((current) => ({ ...current, isPublished: true }));
      utils.forms.getAllMine.invalidate();
    },
    onError(error) {
      toast.error(error.message);
    },
  });

  const unpublishMutation = trpc.forms.unpublish.useMutation({
    onSuccess() {
      toast.success("Form unpublished");
      setForm((current) => ({ ...current, isPublished: false }));
      utils.forms.getAllMine.invalidate();
    },
    onError(error) {
      toast.error(error.message);
    },
  });

  const isSaving = createMutation.isPending || updateMutation.isPending;

  function addField(type: FieldType = "text") {
    setForm((current) => ({
      ...current,
      fields: [
        ...current.fields,
        {
          clientId: crypto.randomUUID(),
          type,
          label: "Untitled field",
          placeholder: "",
          required: false,
          options: optionTypes.includes(type) ? ["Option 1"] : [],
          order: current.fields.length,
        },
      ],
    }));
  }

  function updateField(clientId: string, patch: Partial<BuilderField>) {
    setForm((current) => ({
      ...current,
      fields: current.fields.map((field) => {
        if (field.clientId !== clientId) {
          return field;
        }

        const nextType = patch.type ?? field.type;
        const shouldHaveOptions = optionTypes.includes(nextType);

        const nextOptions =
          patch.options ??
          (field.options.length ? field.options : ["Option 1"]);

        return {
          ...field,
          ...patch,
          options: shouldHaveOptions ? nextOptions : [],
        };
      }),
    }));
  }

  function removeField(clientId: string) {
    setForm((current) => ({
      ...current,
      fields: current.fields
        .filter((field) => field.clientId !== clientId)
        .map((field, index) => ({ ...field, order: index })),
    }));
  }

  function moveField(clientId: string, direction: -1 | 1) {
    const fields = [...sortedFields];
    const index = fields.findIndex((field) => field.clientId === clientId);
    const target = index + direction;

    if (index < 0 || target < 0 || target >= fields.length) {
      return;
    }

    const [field] = fields.splice(index, 1);
    if (!field) {
      return;
    }

    fields.splice(target, 0, field);
    setForm((current) => ({
      ...current,
      fields: fields.map((item, order) => ({ ...item, order })),
    }));
  }

  function handleDrop(targetClientId: string) {
    if (!draggedFieldId || draggedFieldId === targetClientId) {
      setDraggedFieldId(null);
      return;
    }

    const fields = [...sortedFields];
    const from = fields.findIndex((field) => field.clientId === draggedFieldId);
    const to = fields.findIndex((field) => field.clientId === targetClientId);

    if (from >= 0 && to >= 0) {
      const [field] = fields.splice(from, 1);
      if (field) {
        fields.splice(to, 0, field);
        setForm((current) => ({
          ...current,
          fields: fields.map((item, order) => ({ ...item, order })),
        }));
      }
    }

    setDraggedFieldId(null);
  }

  function payload() {
    return {
      title: form.title,
      description: form.description || null,
      slug: form.slug?.trim() || undefined,
      visibility: form.visibility,
      fields: sortedFields.map((field, order) => ({
        id: field.id,
        type: field.type,
        label: field.label,
        placeholder: field.placeholder || null,
        required: field.required,
        options: optionTypes.includes(field.type) ? field.options : undefined,
        order,
      })),
    };
  }

  function saveDraft() {
    if (form.id) {
      updateMutation.mutate({ id: form.id, ...payload() });
      return;
    }

    createMutation.mutate(payload());
  }

  return (
    <div className="space-y-6 pb-24">
      <div className="rounded-[2rem] border bg-card/80 p-6 shadow-xl backdrop-blur-xl">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-3xl font-semibold tracking-tight">
              {form.id ? "Edit form" : "Create form"}
            </h2>
            {form.isPublished ? <Badge className="rounded-full">Published</Badge> : <Badge variant="secondary" className="rounded-full">Draft</Badge>}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Build fields, save drafts, publish when ready, and preview the respondent view.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="rounded-2xl" onClick={() => router.push("/dashboard/forms")}>
            Back
          </Button>
          <Button variant="outline" className="rounded-2xl" onClick={saveDraft} disabled={isSaving}>
            <Save aria-hidden="true" />
            {isSaving ? "Saving..." : "Save draft"}
          </Button>
          {form.id && (
            <Button
              className="rounded-2xl"
              onClick={() =>
                form.isPublished
                  ? unpublishMutation.mutate({ id: form.id! })
                  : publishMutation.mutate({ id: form.id! })
              }
              disabled={publishMutation.isPending || unpublishMutation.isPending}
            >
              <Send aria-hidden="true" />
              {form.isPublished ? "Unpublish" : "Publish"}
            </Button>
          )}
        </div>
      </div>
      </div>

      <Tabs defaultValue="builder" className="space-y-6">
        <TabsList className="rounded-2xl bg-card/80 p-1 backdrop-blur">
          <TabsTrigger value="builder">Builder</TabsTrigger>
          <TabsTrigger value="preview">
            <Eye aria-hidden="true" />
            Preview
          </TabsTrigger>
        </TabsList>
        <TabsContent value="builder" className="space-y-6">
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <div className="space-y-6">
              <Card className="rounded-[2rem] bg-card/80 shadow-xl backdrop-blur-xl">
                <CardHeader>
                  <CardTitle>Form details</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={form.title}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, title: event.target.value }))
                      }
                      placeholder="Startup feedback"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={form.description ?? ""}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, description: event.target.value }))
                      }
                      placeholder="Tell respondents what this form is about."
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="slug">Slug</Label>
                    <Input
                      id="slug"
                      value={form.slug ?? ""}
                      onChange={(event) =>
                        setForm((current) => ({ ...current, slug: event.target.value }))
                      }
                      placeholder="auto-generated"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="visibility">Visibility</Label>
                    <select
                      id="visibility"
                      value={form.visibility}
                      onChange={(event) =>
                        setForm((current) => ({
                          ...current,
                          visibility: event.target.value as BuilderForm["visibility"],
                        }))
                      }
                    className="h-10 w-full rounded-2xl border bg-background px-3 text-sm"
                    >
                      <option value="private">Private</option>
                      <option value="public">Public</option>
                    </select>
                  </div>
                </CardContent>
              </Card>

              <Card className="rounded-[2rem] bg-card/80 shadow-xl backdrop-blur-xl">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Fields</CardTitle>
                  <Button onClick={() => addField()} size="sm" className="rounded-2xl">
                    <Plus aria-hidden="true" />
                    Add field
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  {sortedFields.length ? (
                    sortedFields.map((field, index) => (
                      <FieldEditor
                        key={field.clientId}
                        field={field}
                        index={index}
                        isFirst={index === 0}
                        isLast={index === sortedFields.length - 1}
                        onUpdate={(patch) => updateField(field.clientId, patch)}
                        onRemove={() => removeField(field.clientId)}
                        onMove={(direction) => moveField(field.clientId, direction)}
                        onDragStart={() => setDraggedFieldId(field.clientId)}
                        onDrop={() => handleDrop(field.clientId)}
                      />
                    ))
                  ) : (
                    <div className="rounded-2xl border border-dashed p-8 text-center">
                      <p className="text-sm font-medium">No fields yet</p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Add your first question to start building this form.
                      </p>
                      <Button className="mt-4 rounded-2xl" onClick={() => addField()}>
                        <Plus aria-hidden="true" />
                        Add field
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-4">
              <Card className="sticky top-24 rounded-[2rem] bg-card/80 shadow-xl backdrop-blur-xl">
                <CardHeader>
                  <CardTitle>Quick add</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-2">
                  {fieldTypes.map((type) => (
                    <Button
                      key={type.value}
                      variant="outline"
                      size="sm"
                      className="rounded-2xl"
                      onClick={() => addField(type.value)}
                    >
                      {type.label}
                    </Button>
                  ))}
                </CardContent>
              </Card>
              <FormPreview title={form.title} description={form.description} fields={sortedFields} />
            </div>
          </div>
        </TabsContent>
        <TabsContent value="preview">
          <FormPreview title={form.title} description={form.description} fields={sortedFields} />
        </TabsContent>
      </Tabs>
      <div className="fixed inset-x-0 bottom-4 z-40 mx-auto w-[calc(100%-2rem)] max-w-3xl rounded-[2rem] border bg-card/90 p-3 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
          <div className="text-sm">
            <p className="font-medium">{form.title || "Untitled form"}</p>
            <p className="text-muted-foreground">{sortedFields.length} fields ready</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="rounded-2xl" onClick={saveDraft} disabled={isSaving}>
              <Save aria-hidden="true" />
              {isSaving ? "Saving..." : "Save"}
            </Button>
            {form.id ? (
              <Button
                className="rounded-2xl"
                onClick={() =>
                  form.isPublished
                    ? unpublishMutation.mutate({ id: form.id! })
                    : publishMutation.mutate({ id: form.id! })
                }
                disabled={publishMutation.isPending || unpublishMutation.isPending}
              >
                <Send aria-hidden="true" />
                {form.isPublished ? "Unpublish" : "Publish"}
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

interface FieldEditorProps {
  field: BuilderField;
  index: number;
  isFirst: boolean;
  isLast: boolean;
  onUpdate: (patch: Partial<BuilderField>) => void;
  onRemove: () => void;
  onMove: (direction: -1 | 1) => void;
  onDragStart: () => void;
  onDrop: () => void;
}

function FieldEditor({
  field,
  index,
  isFirst,
  isLast,
  onUpdate,
  onRemove,
  onMove,
  onDragStart,
  onDrop,
}: FieldEditorProps) {
  const hasOptions = optionTypes.includes(field.type);

  return (
    <motion.div
      draggable
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      onDragStart={onDragStart}
      onDragOver={(event) => event.preventDefault()}
      onDrop={onDrop}
      className="rounded-[1.5rem] border bg-background/70 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <GripVertical className="size-4" aria-hidden="true" />
          Field {index + 1}
        </div>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon-sm" onClick={() => onMove(-1)} disabled={isFirst}>
            <ArrowUp aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => onMove(1)} disabled={isLast}>
            <ArrowDown aria-hidden="true" />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={onRemove}>
            <Trash2 aria-hidden="true" />
          </Button>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-[1fr_180px]">
        <div className="space-y-2">
          <Label>Label</Label>
          <Input value={field.label} onChange={(event) => onUpdate({ label: event.target.value })} />
        </div>
        <div className="space-y-2">
          <Label>Type</Label>
          <select
            value={field.type}
            onChange={(event) => onUpdate({ type: event.target.value as FieldType })}
            className="h-10 w-full rounded-2xl border bg-background px-3 text-sm"
          >
            {fieldTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>
        {!["rating", "date", "checkbox"].includes(field.type) && (
          <div className="space-y-2 md:col-span-2">
            <Label>Placeholder</Label>
            <Input
              value={field.placeholder ?? ""}
              onChange={(event) => onUpdate({ placeholder: event.target.value })}
            />
          </div>
        )}
      </div>
      <div className="mt-4 flex items-center gap-2">
        <Switch
          checked={field.required}
          onCheckedChange={(checked) => onUpdate({ required: checked })}
        />
        <Label>Required</Label>
      </div>
      {hasOptions ? (
        <>
          <Separator className="my-4" />
          <div className="space-y-3">
            <Label>Options</Label>
            {field.options.map((option, optionIndex) => (
              <div key={optionIndex} className="flex gap-2">
                <Input
                  value={option}
                  onChange={(event) => {
                    const nextOptions = [...field.options];
                    nextOptions[optionIndex] = event.target.value;
                    onUpdate({ options: nextOptions });
                  }}
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() =>
                    onUpdate({
                      options: field.options.filter((_, currentIndex) => currentIndex !== optionIndex),
                    })
                  }
                  disabled={field.options.length === 1}
                >
                  <Trash2 aria-hidden="true" />
                </Button>
              </div>
            ))}
            <Button
              variant="outline"
              size="sm"
              onClick={() => onUpdate({ options: [...field.options, `Option ${field.options.length + 1}`] })}
            >
              <Plus aria-hidden="true" />
              Add option
            </Button>
          </div>
        </>
      ) : null}
    </motion.div>
  );
}
