"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useTranslations, useLocale } from "next-intl";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Globe, Sun, Moon, Laptop } from "lucide-react";

export default function GeneralSettingsPage() {
    const { user, getMe } = useAuth();
    const t = useTranslations("Settings.general");
    const locale = useLocale();
    const { theme, setTheme } = useTheme();

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const requestedUserRef = useRef(false);

    useEffect(() => {
        if (user) {
            requestedUserRef.current = false;
            return;
        }

        if (requestedUserRef.current) return;

        requestedUserRef.current = true;
        void getMe().catch(() => {
            requestedUserRef.current = false;
        });
    }, [user, getMe]);

    const handleLocaleChange = (newLocale: string) => {
        document.cookie = `next-intl-locale=${newLocale};path=/;max-age=31536000`;
        window.location.reload();
    };

    return (
        <div className="space-y-6">
            {error && (
                <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            {success && (
                <Alert className="border-green-500 bg-green-50 dark:bg-green-900/20">
                    <AlertDescription className="text-green-600 dark:text-green-400">
                        {success}
                    </AlertDescription>
                </Alert>
            )}

            {/* Language Section */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Globe className="w-5 h-5 text-blue-600" />
                        <CardTitle>{t("language")}</CardTitle>
                    </div>
                    <CardDescription>{t("languageDesc")}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <Button
                            variant={locale === "en" ? "default" : "outline"}
                            onClick={() => handleLocaleChange("en")}
                            className="justify-start gap-2 h-12"
                        >
                            <span>🇺🇸</span> English {locale === "en" && "✓"}
                        </Button>
                        <Button
                            variant={locale === "bn" ? "default" : "outline"}
                            onClick={() => handleLocaleChange("bn")}
                            className="justify-start gap-2 h-12"
                        >
                            <span>🇧🇩</span> বাংলা {locale === "bn" && "✓"}
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Appearance Section */}
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Sun className="w-5 h-5 text-blue-600" />
                        <CardTitle>{t("appearance")}</CardTitle>
                    </div>
                    <CardDescription>{t("appearanceDesc")}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                        <Button
                            variant={theme === "light" ? "default" : "outline"}
                            onClick={() => setTheme("light")}
                            className="flex-col gap-2 h-20"
                        >
                            <Sun className="w-5 h-5" />
                            <span className="text-xs font-medium">Light</span>
                        </Button>
                        <Button
                            variant={theme === "dark" ? "default" : "outline"}
                            onClick={() => setTheme("dark")}
                            className="flex-col gap-2 h-20"
                        >
                            <Moon className="w-5 h-5" />
                            <span className="text-xs font-medium">Dark</span>
                        </Button>
                        <Button
                            variant={theme === "system" ? "default" : "outline"}
                            onClick={() => setTheme("system")}
                            className="flex-col gap-2 h-20"
                        >
                            <Laptop className="w-5 h-5" />
                            <span className="text-xs font-medium">System</span>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
