"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { BreadcrumbNav } from "@/components/BreadcrumbNav";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { UploadCloud } from "lucide-react";

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [agentName, setAgentName] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [callDate, setCallDate] = useState("");
  const [duration, setDuration] = useState<number | "">("");
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState("");

  const onFile = useCallback(async (f: File | null) => {
    setFile(f);
    if (!f) {
      setPreview("");
      return;
    }
    const low = f.name.toLowerCase();
    const isAudio = [".mp3", ".wav", ".m4a", ".webm", ".mp4", ".mpeg", ".mpga", ".ogg", ".oga", ".flac"].some(
      (ext) => low.endsWith(ext)
    );
    const maxBytes = isAudio ? 25 * 1024 * 1024 : 10 * 1024 * 1024;
    if (f.size > maxBytes) {
      toast.error(isAudio ? "Audio too large (max 25MB)" : "File too large (max 10MB)");
      setFile(null);
      return;
    }
    if (low.endsWith(".txt")) {
      const t = await f.text();
      setPreview(t.slice(0, 500));
    } else if (isAudio) {
      setPreview(
        "(Audio — transcript will be created with OpenAI Speech-to-Text after upload; may take a minute.)"
      );
    } else {
      setPreview("(PDF — text extracted on upload)");
    }
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const f = e.dataTransfer.files[0];
      if (f) void onFile(f);
    },
    [onFile]
  );

  async function submit() {
    if (!file) {
      toast.error("Select a file");
      return;
    }
    if (!agentName.trim()) {
      toast.error("Agent name is required");
      return;
    }
    setIsUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("agentName", agentName.trim());
      fd.append("customerName", customerName.trim());
      if (callDate) fd.append("callDate", callDate);
      if (duration !== "") fd.append("duration", String(duration));
      const res = await fetch("/api/upload-transcript", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? res.statusText);
      toast.success("Transcript saved");
      window.location.href = `/calls/${data.transcriptId}`;
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <AppShell title="Upload transcript">
      <BreadcrumbNav items={[{ label: "Home", href: "/" }, { label: "Upload" }]} />
      <div className="mx-auto max-w-2xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Transcript file</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={onDrop}
              className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/20 px-6 py-12 text-center"
            >
              <UploadCloud className="mb-2 h-10 w-10 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Drag &amp; drop transcript (.txt, .pdf) or call recording (.mp3, .wav, .m4a, …)
              </p>
              <Input
                type="file"
                accept=".txt,.pdf,.mp3,.wav,.m4a,.webm,.mp4,.mpeg,.mpga,.ogg,.oga,.flac"
                className="mt-4 max-w-xs"
                onChange={(e) => void onFile(e.target.files?.[0] ?? null)}
              />
              {file ? (
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-sm">
                  <Badge variant="outline">{file.name}</Badge>
                  <span className="text-muted-foreground">
                    {(file.size / 1024).toFixed(1)} KB
                  </span>
                </div>
              ) : null}
            </div>
            {isUploading ? <Progress value={66} className="h-2" /> : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Call details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="agent">Agent name *</Label>
              <Input
                id="agent"
                value={agentName}
                onChange={(e) => setAgentName(e.target.value)}
                placeholder="Sarah Johnson"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="customer">Customer name</Label>
              <Input
                id="customer"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="date">Call date</Label>
              <Input
                id="date"
                type="date"
                value={callDate}
                onChange={(e) => setCallDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dur">Duration (minutes)</Label>
              <Input
                id="dur"
                type="number"
                min={1}
                value={duration}
                onChange={(e) =>
                  setDuration(e.target.value === "" ? "" : Number(e.target.value))
                }
              />
            </div>
          </CardContent>
        </Card>

        {preview ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Preview (first 500 chars)</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="max-h-48 overflow-auto rounded-md bg-muted/50 p-3 text-xs">
                {preview}
              </pre>
            </CardContent>
          </Card>
        ) : null}

        <Button className="w-full" size="lg" disabled={isUploading} onClick={() => void submit()}>
          {isUploading ? "Uploading…" : "Save transcript"}
        </Button>
      </div>
    </AppShell>
  );
}
