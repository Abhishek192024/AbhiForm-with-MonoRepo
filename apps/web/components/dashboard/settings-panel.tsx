"use client";

import { Bell, Camera, KeyRound, Monitor, Moon, ShieldCheck, Sun, User, Users } from "lucide-react";
import { useTheme } from "next-themes";

import { Avatar, AvatarFallback, AvatarImage } from "~/components/ui/avatar";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Switch } from "~/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";

interface SettingsPanelProps {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
}

export function SettingsPanel({ user }: SettingsPanelProps) {
  const { setTheme, theme } = useTheme();

  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] border bg-card/80 p-6 shadow-xl backdrop-blur-xl sm:p-8">
        <h2 className="text-4xl font-semibold tracking-tight sm:text-5xl">Settings</h2>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Manage your profile, security preferences, notifications, and workspace presentation.
        </p>
      </section>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="h-auto flex-wrap rounded-2xl bg-card/80 p-1 backdrop-blur">
          <TabsTrigger value="profile" className="rounded-xl"><User className="size-4" />Profile</TabsTrigger>
          <TabsTrigger value="appearance" className="rounded-xl"><Sun className="size-4" />Appearance</TabsTrigger>
          <TabsTrigger value="security" className="rounded-xl"><ShieldCheck className="size-4" />Security</TabsTrigger>
          <TabsTrigger value="notifications" className="rounded-xl"><Bell className="size-4" />Notifications</TabsTrigger>
          <TabsTrigger value="workspace" className="rounded-xl"><Users className="size-4" />Workspace</TabsTrigger>
        </TabsList>

        <TabsContent value="profile">
          <SettingsCard title="Profile">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <Avatar className="size-20">
                <AvatarImage src={user.image ?? undefined} alt={user.name ?? ""} />
                <AvatarFallback>{user.name?.charAt(0) ?? "A"}</AvatarFallback>
              </Avatar>
              <Button variant="outline" className="w-fit rounded-2xl">
                <Camera className="size-4" />
                Upload avatar
              </Button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input defaultValue={user.name ?? ""} className="rounded-2xl" />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input defaultValue={user.email ?? ""} className="rounded-2xl" />
              </div>
            </div>
            <Button className="w-fit rounded-2xl">Update profile</Button>
          </SettingsCard>
        </TabsContent>

        <TabsContent value="appearance">
          <SettingsCard title="Appearance">
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { value: "light", label: "Light", icon: Sun },
                { value: "dark", label: "Dark", icon: Moon },
                { value: "system", label: "System", icon: Monitor },
              ].map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setTheme(item.value)}
                  className="rounded-2xl border bg-background/60 p-5 text-left transition hover:-translate-y-1 hover:shadow-lg data-[active=true]:border-foreground"
                  data-active={theme === item.value}
                >
                  <item.icon className="mb-4 size-5" />
                  <p className="font-medium">{item.label}</p>
                </button>
              ))}
            </div>
          </SettingsCard>
        </TabsContent>

        <TabsContent value="security">
          <SettingsCard title="Security">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Current password</Label>
                <Input type="password" className="rounded-2xl" />
              </div>
              <div className="space-y-2">
                <Label>New password</Label>
                <Input type="password" className="rounded-2xl" />
              </div>
            </div>
            <Button className="w-fit rounded-2xl">
              <KeyRound className="size-4" />
              Change password
            </Button>
          </SettingsCard>
        </TabsContent>

        <TabsContent value="notifications">
          <SettingsCard title="Notifications">
            {["Email me response summaries", "Notify me about published form activity", "Send product updates"].map((item) => (
              <div key={item} className="flex items-center justify-between rounded-2xl border bg-background/60 p-4">
                <p className="font-medium">{item}</p>
                <Switch defaultChecked />
              </div>
            ))}
          </SettingsCard>
        </TabsContent>

        <TabsContent value="workspace">
          <SettingsCard title="Workspace">
            <div className="space-y-2">
              <Label>Workspace name</Label>
              <Input defaultValue="AbhiForm Studio" className="rounded-2xl" />
            </div>
            <div className="space-y-2">
              <Label>Default form visibility</Label>
              <select className="h-11 w-full rounded-2xl border bg-background px-4 text-sm">
                <option>Private</option>
                <option>Public</option>
              </select>
            </div>
            <Button className="w-fit rounded-2xl">Save workspace</Button>
          </SettingsCard>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function SettingsCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="rounded-[2rem] bg-card/80 shadow-xl backdrop-blur-xl">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">{children}</CardContent>
    </Card>
  );
}
