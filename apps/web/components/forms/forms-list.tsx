"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FileText, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "~/components/ui/empty";
import { Input } from "~/components/ui/input";
import { Skeleton } from "~/components/ui/skeleton";
import { trpc } from "~/trpc/client";

export function FormsList() {
  const router = useRouter();
  const utils = trpc.useUtils();
  const [search, setSearch] = useState("");
  const formsQuery = trpc.forms.getAllMine.useQuery();
  const deleteMutation = trpc.forms.delete.useMutation({
    onSuccess() {
      toast.success("Form deleted");
      utils.forms.getAllMine.invalidate();
    },
    onError(error) {
      toast.error(error.message);
    },
  });

  const filteredForms = useMemo(() => {
    const query = search.trim().toLowerCase();
    const forms = formsQuery.data ?? [];

    if (!query) {
      return forms;
    }

    return forms.filter(
      (form) =>
        form.title.toLowerCase().includes(query) ||
        form.slug.toLowerCase().includes(query) ||
        form.description?.toLowerCase().includes(query),
    );
  }, [formsQuery.data, search]);

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border bg-card/80 p-6 shadow-xl backdrop-blur-xl sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-muted-foreground">Forms</p>
          <h2 className="mt-2 text-4xl font-semibold tracking-tight">Manage your forms</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Create drafts, publish forms, and return to edit fields any time.
          </p>
        </div>
        <Button asChild className="rounded-2xl">
          <Link href="/dashboard/forms/create">
            <Plus aria-hidden="true" />
            Create form
          </Link>
        </Button>
        </div>
      </section>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search forms..."
          className="rounded-2xl bg-card/70 pl-9 backdrop-blur"
        />
      </div>

      {formsQuery.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} className="rounded-[2rem] bg-card/80">
              <CardHeader>
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent className="space-y-3">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredForms.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredForms.map((form) => (
            <motion.div
              key={form.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
            >
            <Card className="h-full rounded-[2rem] bg-card/80 shadow-lg backdrop-blur-xl transition hover:border-foreground/30 hover:shadow-2xl">
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <CardTitle className="line-clamp-1">{form.title}</CardTitle>
                    <p className="mt-1 text-sm text-muted-foreground">/{form.slug}</p>
                  </div>
                  <Badge variant={form.isPublished ? "default" : "secondary"} className="rounded-full">
                    {form.isPublished ? "Published" : "Draft"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="line-clamp-2 min-h-10 text-sm text-muted-foreground">
                  {form.description || "No description yet."}
                </p>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-muted-foreground">Visibility</p>
                    <p className="font-medium capitalize">{form.visibility}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Responses</p>
                    <p className="font-medium">{form.responseCount}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Created</p>
                    <p className="font-medium">{formatDate(form.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Updated</p>
                    <p className="font-medium">{formatDate(form.updatedAt)}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button className="flex-1 rounded-2xl" onClick={() => router.push(`/dashboard/forms/${form.id}`)}>
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="rounded-2xl"
                    onClick={() => {
                      if (window.confirm("Delete this form? This cannot be undone.")) {
                        deleteMutation.mutate({ id: form.id });
                      }
                    }}
                  >
                    <Trash2 aria-hidden="true" />
                  </Button>
                </div>
              </CardContent>
            </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <Empty className="min-h-96 rounded-[2rem] border bg-card/80 backdrop-blur-xl">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileText aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle>{search ? "No matching forms" : "No forms yet"}</EmptyTitle>
            <EmptyDescription>
              {search
                ? "Try a different search term."
                : "Create your first draft and start adding fields."}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button asChild className="rounded-2xl">
              <Link href="/dashboard/forms/create">
                <Plus aria-hidden="true" />
                Create form
              </Link>
            </Button>
          </EmptyContent>
        </Empty>
      )}
    </div>
  );
}

function formatDate(value: Date | string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}
