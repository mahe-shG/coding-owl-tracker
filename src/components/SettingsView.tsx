'use client';

import React, { useState } from 'react';
import { Check, PlugZap, RotateCcw, Save, Send } from 'lucide-react';
import type {
  AppSettings,
  CodingOwlState,
  RoastIntensity,
  TeammateProfile,
} from '@/types/coding-owl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface SettingsViewProps {
  state: CodingOwlState;
  onSaveSettings: (users: [TeammateProfile, TeammateProfile], settings: AppSettings) => Promise<void>;
  onSendTestAlert: () => Promise<void>;
  onResetDemo: () => Promise<void>;
}

const INTENSITY_OPTIONS: { id: RoastIntensity; label: string; desc: string }[] = [
  { id: 'gentle', label: 'Gentle', desc: 'Dry sarcasm, mild stamps' },
  { id: 'normal', label: 'Normal', desc: 'Balanced escalations' },
  { id: 'brutal', label: 'Brutal', desc: 'Immediate Savage/Feral tone' },
];

export function SettingsView({
  state,
  onSaveSettings,
  onSendTestAlert,
  onResetDemo,
}: SettingsViewProps) {
  const [draftUsers, setDraftUsers] = useState<[TeammateProfile, TeammateProfile]>(state.users);
  const [draftSettings, setDraftSettings] = useState<AppSettings>(state.settings);
  const [saving, setSaving] = useState(false);
  const [testingAlert, setTestingAlert] = useState(false);

  const updateUserField = <K extends keyof TeammateProfile>(
    idx: 0 | 1,
    field: K,
    value: TeammateProfile[K]
  ) => {
    setDraftUsers((prev) => {
      const next = [...prev] as [TeammateProfile, TeammateProfile];
      next[idx] = { ...next[idx], [field]: value };
      return next;
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveSettings(draftUsers, draftSettings);
    } finally {
      setSaving(false);
    }
  };

  const handleTestWebhook = async () => {
    setTestingAlert(true);
    try {
      await onSendTestAlert();
    } finally {
      setTestingAlert(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Teammate Profiles & Daily Goals */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {([0, 1] as const).map((idx) => {
          const user = draftUsers[idx];
          return (
            <Card key={user.id}>
              <CardHeader>
                <CardTitle>TEAMMATE {idx === 0 ? 'ALPHA' : 'BETA'} CONFIG</CardTitle>
                <Badge variant={idx === 0 ? 'amber' : 'neutral'}>
                  {idx === 0 ? 'SLOT A' : 'SLOT B'}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="space-y-1">
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-[#8B95A5]">
                      Display Name
                    </span>
                    <Input
                      value={user.name}
                      onChange={(e) => updateUserField(idx, 'name', e.target.value)}
                      required
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-[#8B95A5]">
                      Role Label
                    </span>
                    <Input
                      value={user.role}
                      onChange={(e) => updateUserField(idx, 'role', e.target.value)}
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="space-y-1">
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-[#8B95A5]">
                      GitHub Handle
                    </span>
                    <Input
                      value={user.githubHandle}
                      onChange={(e) => updateUserField(idx, 'githubHandle', e.target.value)}
                      required
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-[#8B95A5]">
                      LeetCode Handle
                    </span>
                    <Input
                      value={user.leetcodeHandle}
                      onChange={(e) => updateUserField(idx, 'leetcodeHandle', e.target.value)}
                      required
                    />
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <label className="space-y-1">
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-[#8B95A5]">
                      Daily Commit Goal
                    </span>
                    <Input
                      type="number"
                      min={1}
                      max={20}
                      value={user.dailyCommitGoal}
                      onChange={(e) =>
                        updateUserField(idx, 'dailyCommitGoal', Math.max(1, Number(e.target.value)))
                      }
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="block font-mono text-[10px] uppercase tracking-wider text-[#8B95A5]">
                      Daily LeetCode Goal
                    </span>
                    <Input
                      type="number"
                      min={1}
                      max={10}
                      value={user.dailySolveGoal}
                      onChange={(e) =>
                        updateUserField(idx, 'dailySolveGoal', Math.max(1, Number(e.target.value)))
                      }
                    />
                  </label>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Roast Intensity & Discord Webhook */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>OWL ROAST INTENSITY</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 gap-2">
              {INTENSITY_OPTIONS.map((opt) => {
                const selected = draftSettings.roastIntensity === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setDraftSettings((prev) => ({ ...prev, roastIntensity: opt.id }))
                    }
                    className={cn(
                      'flex items-center justify-between rounded-md border px-3 py-2.5 text-left transition-colors cursor-pointer',
                      selected
                        ? 'border-[#FFB020]/50 bg-[#FFB020]/10 text-[#F1F4F8]'
                        : 'border-white/[0.08] bg-[#07090C] text-[#8B95A5] hover:border-white/[0.16]'
                    )}
                  >
                    <div>
                      <p className="font-mono text-xs font-semibold uppercase tracking-wider">
                        {opt.label}
                      </p>
                      <p className="text-[11px] text-[#8B95A5]">{opt.desc}</p>
                    </div>
                    {selected && <Check className="h-4 w-4 text-[#FFB020]" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>DISCORD DISPATCH WEBHOOK</CardTitle>
            <Badge variant="neutral">MOCK MODE</Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="block space-y-1.5">
              <span className="block font-mono text-[10px] uppercase tracking-wider text-[#8B95A5]">
                Webhook URL (Masked)
              </span>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  type="password"
                  value={draftSettings.discordWebhookUrl}
                  onChange={(e) =>
                    setDraftSettings((prev) => ({ ...prev, discordWebhookUrl: e.target.value }))
                  }
                  aria-label="Discord webhook URL"
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleTestWebhook}
                  disabled={testingAlert}
                  className="shrink-0"
                >
                  <Send className="h-3.5 w-3.5 text-[#FFB020]" aria-hidden="true" />
                  {testingAlert ? 'Dispatching...' : 'Send test alert'}
                </Button>
              </div>
            </label>

            <div className="flex items-center justify-between rounded-md border border-white/[0.08] bg-[#07090C] px-3 py-2.5">
              <div>
                <p className="text-xs font-medium text-[#F1F4F8]">
                  Auto-post Wall of Shame alerts
                </p>
                <p className="font-mono text-[10px] text-[#8B95A5]">
                  Dispatches roast embed &amp; meme payload when midnight check fails
                </p>
              </div>
              <Switch
                checked={draftSettings.autoNotifyDiscord}
                onCheckedChange={(checked) =>
                  setDraftSettings((prev) => ({ ...prev, autoNotifyDiscord: checked }))
                }
                aria-label="Auto-post Wall of Shame alerts"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Integration Checklist */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <PlugZap className="h-3.5 w-3.5 text-[#FFB020]" aria-hidden="true" />
            <CardTitle>INTEGRATION ADAPTERS</CardTitle>
          </div>
          <span className="font-mono text-[10px] text-[#667080]">
            SWAP VIA SRC/LIB/API-CLIENT.TS
          </span>
        </CardHeader>

        <CardContent>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {state.integrations.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-md border border-white/[0.08] bg-[#07090C] p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs font-semibold text-[#F1F4F8]">{item.name}</p>
                  <Badge variant={item.status === 'connected' ? 'done' : 'amber'}>
                    {item.status.toUpperCase()}
                  </Badge>
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#8B95A5]">
                  {item.description}
                </p>
                <p className="mt-2 truncate font-mono text-[10px] text-[#667080]">
                  {item.endpoint}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/[0.08] bg-[#0E1218] p-4">
        <Button type="button" variant="destructive" onClick={onResetDemo}>
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset demo data
        </Button>

        <Button type="submit" variant="default" disabled={saving}>
          <Save className="h-3.5 w-3.5" aria-hidden="true" />
          {saving ? 'Saving...' : 'Save Configuration'}
        </Button>
      </div>
    </form>
  );
}
