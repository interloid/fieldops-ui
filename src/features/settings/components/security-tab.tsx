'use client';

import { useState } from 'react';
import { Copy, KeyRound, RefreshCw } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/components/ui/toast';
import { useSettingsStore } from '@/store/settings-store';

import { SectionShell } from './section-shell';

function generateMaskedKey(): string {
    const chars = '0123456789abcdef';
    const rand = (len: number) =>
        Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    return `fops_live_${rand(4)}••••••••••••••••${rand(4)}`;
}

export function SecurityTab() {
    const security = useSettingsStore((s) => s.security);
    const update = useSettingsStore((s) => s.updateSecurity);
    const [apiKey, setApiKey] = useState('fops_live_8f3a••••••••••••••••4c21');
    const [rotatedAt, setRotatedAt] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    const copyKey = async () => {
        try {
            await navigator.clipboard.writeText(apiKey);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch {
            // clipboard unavailable — ignore
        }
    };

    const rotateKey = () => {
        const next = generateMaskedKey();
        setApiKey(next);
        setRotatedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        toast.success('API key rotated', { description: 'Your new organization key is active.' });
    };

    return (
        <div className="space-y-6">
            <SectionShell
                title="Security & access"
                description="Session and authentication controls for your organization."
            >
                <FormField
                    label="Session timeout (minutes)"
                    hint="Sign users out after this period of inactivity."
                    className="max-w-xs"
                >
                    <Input
                        type="number"
                        min={5}
                        max={480}
                        value={security.sessionTimeoutMin}
                        onChange={(e) =>
                            update({
                                sessionTimeoutMin: Number(e.target.value),
                            })
                        }
                    />
                </FormField>

                <div className="flex items-center justify-between gap-3 rounded-xl bg-(--surface-secondary) px-4 py-3">
                    <div>
                        <p className="text-sm font-medium text-(--text-primary)">
                            Require 2FA for org admins
                        </p>
                        <p className="text-xs text-(--text-secondary)">
                            Admins must set up two-factor authentication to sign
                            in.
                        </p>
                    </div>
                    <Switch
                        checked={security.require2fa}
                        onCheckedChange={(v) => update({ require2fa: v })}
                    />
                </div>
            </SectionShell>

            <SectionShell
                title="API keys"
                description="Programmatic access to the FieldOps API. Keep these secret."
            >
                <div className="flex items-center gap-3 rounded-xl border border-(--border-subtle) bg-(--surface-secondary) px-4 py-3">
                    <KeyRound
                        size={18}
                        className="shrink-0 text-(--text-secondary)"
                    />
                    <code className="flex-1 truncate font-mono text-sm text-(--text-primary)">
                        {apiKey}
                    </code>
                    <Button
                        size="sm"
                        variant="ghost"
                        leftIcon={<Copy size={14} />}
                        onClick={copyKey}
                    >
                        {copied ? 'Copied' : 'Copy'}
                    </Button>
                    <Button
                        size="sm"
                        variant="secondary"
                        leftIcon={<RefreshCw size={14} />}
                        onClick={rotateKey}
                    >
                        Rotate
                    </Button>
                </div>
                <p className="text-xs text-(--text-secondary)">
                    {rotatedAt
                        ? `Last rotated today at ${rotatedAt}. Previous tokens are revoked immediately.`
                        : 'Rotating a key immediately revokes the previous token for integrations.'}
                </p>
            </SectionShell>
        </div>
    );
}
