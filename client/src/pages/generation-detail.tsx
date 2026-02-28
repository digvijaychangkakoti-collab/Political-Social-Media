import { useRoute, Link } from "wouter";
import { useGenerations } from "@/hooks/use-generations";
import { useAsset } from "@/hooks/use-assets";
import { ArrowLeft, Copy, CheckCircle2, Instagram, Facebook, Linkedin, Youtube, Twitter, BarChart2, Hash, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface PlatformContent {
  instagram?: { caption: string; hashtags: string[] };
  x?: { text: string; hashtags: string[] };
  facebook?: { caption: string; hashtags: string[] };
  linkedin?: { text: string; hashtags: string[] };
  youtube?: { title: string; description: string; hashtags: string[]; script: string };
  hashtagScore?: number;
  engagementScore?: number;
  narrativeHeat?: number;
}

export default function GenerationDetail() {
  const [, params] = useRoute("/generations/:id");
  const genId = parseInt(params?.id || "0", 10);
  const { data: generations = [], isLoading: genLoading } = useGenerations();
  const generation = generations.find(g => g.id === genId);
  const { data: asset, isLoading: assetLoading } = useAsset(generation?.assetId || 0);
  
  const { toast } = useToast();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyToClipboard = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast({ title: "Copied to clipboard!", variant: "default" });
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      toast({ title: "Failed to copy", variant: "destructive" });
    }
  };

  if (genLoading || assetLoading) return (
    <div className="p-8 max-w-7xl mx-auto flex justify-center">
      <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
    </div>
  );
  if (!generation) return <div className="p-8 max-w-7xl mx-auto text-white">Generation not found.</div>;

  const content = generation.content as unknown as PlatformContent;
  const engagementScore = content.engagementScore ?? generation.engagementScore ?? 85;
  const hashtagScore = content.hashtagScore ?? 70;
  const narrativeHeat = content.narrativeHeat ?? 65;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-fade-in-up">
      <Link href={asset ? `/assets/${asset.id}` : "/assets"} className="inline-flex items-center gap-2 text-muted-foreground hover:text-white transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Source Asset
      </Link>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 pb-6 border-b border-white/10">
        <div>
          <h1 className="text-3xl font-display font-bold text-white">Campaign Artifacts</h1>
          <div className="flex items-center gap-3 mt-3">
            <span className="px-3 py-1 bg-primary/20 text-primary border border-primary/30 rounded-full text-xs font-mono uppercase tracking-widest font-bold">
              {generation.alignmentMode} Mode
            </span>
            <span className="text-sm font-mono text-muted-foreground">Intensity: {generation.intensity}/5</span>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-4">
          <ScoreCard icon={<BarChart2 className="w-5 h-5 text-emerald-400" />} label="Proj. Engagement" value={engagementScore} color="emerald" />
          <ScoreCard icon={<Hash className="w-5 h-5 text-blue-400" />} label="Hashtag Score" value={hashtagScore} color="blue" />
          <ScoreCard icon={<Flame className="w-5 h-5 text-orange-400" />} label="Narrative Heat" value={narrativeHeat} color="orange" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {content.x && (
          <PlatformCard 
            platform="X (Twitter)" 
            icon={<Twitter className="w-5 h-5" />} 
            colorClass="text-white bg-black border-white/20"
            onCopy={() => copyToClipboard(`${content.x?.text}\n\n${content.x?.hashtags?.join(" ")}`, 'x')}
            copied={copiedKey === 'x'}
            data-testid="card-platform-x"
          >
            <p className="text-white/90 whitespace-pre-wrap leading-relaxed">{content.x.text}</p>
            <p className="text-primary mt-4 font-mono text-sm leading-relaxed">{content.x.hashtags?.join(" ")}</p>
          </PlatformCard>
        )}

        {content.instagram && (
          <PlatformCard 
            platform="Instagram" 
            icon={<Instagram className="w-5 h-5" />} 
            colorClass="text-pink-500 bg-pink-500/10 border-pink-500/20"
            onCopy={() => copyToClipboard(`${content.instagram?.caption}\n\n${content.instagram?.hashtags?.join(" ")}`, 'ig')}
            copied={copiedKey === 'ig'}
            data-testid="card-platform-instagram"
          >
            <p className="text-white/90 whitespace-pre-wrap leading-relaxed">{content.instagram.caption}</p>
            <p className="text-pink-400 mt-4 font-mono text-sm leading-relaxed">{content.instagram.hashtags?.join(" ")}</p>
          </PlatformCard>
        )}

        {content.facebook && (
          <PlatformCard 
            platform="Facebook" 
            icon={<Facebook className="w-5 h-5" />} 
            colorClass="text-blue-600 bg-blue-600/10 border-blue-600/20"
            onCopy={() => copyToClipboard(`${content.facebook?.caption}\n\n${content.facebook?.hashtags?.join(" ")}`, 'fb')}
            copied={copiedKey === 'fb'}
            data-testid="card-platform-facebook"
          >
            <p className="text-white/90 whitespace-pre-wrap leading-relaxed">{content.facebook.caption}</p>
            {content.facebook.hashtags?.length > 0 && (
              <p className="text-blue-400 mt-4 font-mono text-sm leading-relaxed">{content.facebook.hashtags.join(" ")}</p>
            )}
          </PlatformCard>
        )}

        {content.linkedin && (
          <PlatformCard 
            platform="LinkedIn" 
            icon={<Linkedin className="w-5 h-5" />} 
            colorClass="text-blue-500 bg-blue-500/10 border-blue-500/20"
            onCopy={() => copyToClipboard(`${content.linkedin?.text}\n\n${content.linkedin?.hashtags?.join(" ")}`, 'li')}
            copied={copiedKey === 'li'}
            data-testid="card-platform-linkedin"
          >
            <p className="text-white/90 whitespace-pre-wrap leading-relaxed">{content.linkedin.text}</p>
            {content.linkedin.hashtags?.length > 0 && (
              <p className="text-blue-300 mt-4 font-mono text-sm leading-relaxed">{content.linkedin.hashtags.join(" ")}</p>
            )}
          </PlatformCard>
        )}

        {content.youtube && (
          <div className="lg:col-span-2">
            <PlatformCard 
              platform="YouTube Shorts" 
              icon={<Youtube className="w-5 h-5" />} 
              colorClass="text-red-500 bg-red-500/10 border-red-500/20"
              onCopy={() => copyToClipboard(
                `${content.youtube?.title}\n\n${content.youtube?.description}\n\n${content.youtube?.hashtags?.join(" ")}\n\nSCRIPT:\n${content.youtube?.script}`,
                'yt'
              )}
              copied={copiedKey === 'yt'}
              data-testid="card-platform-youtube"
            >
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs text-muted-foreground uppercase tracking-wider font-mono mb-1">Title</h4>
                  <p className="text-lg font-bold text-white">{content.youtube.title}</p>
                </div>
                <div>
                  <h4 className="text-xs text-muted-foreground uppercase tracking-wider font-mono mb-1">Description</h4>
                  <p className="text-white/80">{content.youtube.description}</p>
                </div>
                {content.youtube.hashtags?.length > 0 && (
                  <div>
                    <h4 className="text-xs text-muted-foreground uppercase tracking-wider font-mono mb-1">Hashtags</h4>
                    <p className="text-red-300 font-mono text-sm leading-relaxed">{content.youtube.hashtags.join(" ")}</p>
                  </div>
                )}
                <div className="p-4 bg-black/40 rounded-xl border border-white/5">
                  <h4 className="text-xs text-red-400 uppercase tracking-wider font-mono mb-3">30-Second Voiceover Script</h4>
                  <p className="text-white/90 whitespace-pre-wrap leading-relaxed font-mono text-sm">{content.youtube.script}</p>
                </div>
              </div>
            </PlatformCard>
          </div>
        )}
      </div>
    </div>
  );
}

function ScoreCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
  const colorMap: Record<string, string> = {
    emerald: "bg-emerald-500/10 border-emerald-500/30",
    blue: "bg-blue-500/10 border-blue-500/30",
    orange: "bg-orange-500/10 border-orange-500/30",
  };
  const textMap: Record<string, string> = {
    emerald: "text-emerald-400",
    blue: "text-blue-400",
    orange: "text-orange-400",
  };
  return (
    <div className={`glass-panel px-5 py-3 rounded-2xl border ${colorMap[color]} flex items-center gap-3`} data-testid={`score-${color}`}>
      <div className={`p-2 rounded-full ${colorMap[color]}`}>{icon}</div>
      <div>
        <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">{label}</p>
        <div className="flex items-end gap-1.5">
          <p className={`text-2xl font-display font-bold ${textMap[color]}`}>{value}</p>
          <span className="text-xs text-muted-foreground font-mono pb-0.5">/100</span>
        </div>
      </div>
    </div>
  );
}

function PlatformCard({ platform, icon, colorClass, children, onCopy, copied, ...props }: { 
  platform: string; 
  icon: React.ReactNode; 
  colorClass: string; 
  children: React.ReactNode; 
  onCopy: () => void; 
  copied: boolean;
  [key: string]: unknown;
}) {
  return (
    <div className="glass-panel rounded-2xl flex flex-col h-full hover:border-white/20 transition-all" {...props}>
      <div className="p-4 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-lg border ${colorClass}`}>{icon}</div>
          <h3 className="font-display font-bold text-white">{platform}</h3>
        </div>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onCopy}
          className="text-muted-foreground hover:text-white hover:bg-white/10"
          data-testid={`button-copy-${platform.toLowerCase().replace(/\s+/g, '-')}`}
        >
          {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          <span className="ml-2">{copied ? "Copied" : "Copy"}</span>
        </Button>
      </div>
      <div className="p-6 flex-1 bg-black/10">
        {children}
      </div>
    </div>
  );
}
