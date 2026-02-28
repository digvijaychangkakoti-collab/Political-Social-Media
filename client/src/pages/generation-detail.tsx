import { useRoute, Link } from "wouter";
import { useGenerations } from "@/hooks/use-generations";
import { useAsset } from "@/hooks/use-assets";
import { ArrowLeft, Copy, CheckCircle2, Instagram, Facebook, Linkedin, Youtube, Twitter, BarChart2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface PlatformContent {
  instagram?: { caption: string; hashtags: string[] };
  x?: { text: string; hashtags: string[] };
  facebook?: string;
  linkedin?: string;
  youtube?: { title: string; desc: string; script: string };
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
    } catch (err) {
      toast({ title: "Failed to copy", variant: "destructive" });
    }
  };

  if (genLoading || assetLoading) return <div className="p-8 max-w-7xl mx-auto flex justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div></div>;
  if (!generation) return <div className="p-8 max-w-7xl mx-auto text-white">Generation not found.</div>;

  const content = generation.content as unknown as PlatformContent;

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
        
        <div className="glass-panel px-6 py-4 rounded-2xl border-emerald-500/30 flex items-center gap-4">
          <div className="p-3 bg-emerald-500/20 rounded-full">
            <BarChart2 className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Proj. Engagement Score</p>
            <p className="text-3xl font-display font-bold text-emerald-400">{generation.engagementScore || 92}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* X / Twitter */}
        {content.x && (
          <PlatformCard 
            platform="X (Twitter)" 
            icon={<Twitter className="w-5 h-5" />} 
            color="text-white bg-black border-white/20"
            contentStr={`${content.x.text}\n\n${content.x.hashtags?.join(" ")}`}
            onCopy={() => copyToClipboard(`${content.x?.text}\n\n${content.x?.hashtags?.join(" ")}`, 'x')}
            copied={copiedKey === 'x'}
          >
            <p className="text-white/90 whitespace-pre-wrap leading-relaxed">{content.x.text}</p>
            <p className="text-primary mt-4 font-mono text-sm">{content.x.hashtags?.join(" ")}</p>
          </PlatformCard>
        )}

        {/* Instagram */}
        {content.instagram && (
          <PlatformCard 
            platform="Instagram" 
            icon={<Instagram className="w-5 h-5" />} 
            color="text-pink-500 bg-pink-500/10 border-pink-500/20"
            contentStr={`${content.instagram.caption}\n\n${content.instagram.hashtags?.join(" ")}`}
            onCopy={() => copyToClipboard(`${content.instagram?.caption}\n\n${content.instagram?.hashtags?.join(" ")}`, 'ig')}
            copied={copiedKey === 'ig'}
          >
            <p className="text-white/90 whitespace-pre-wrap leading-relaxed">{content.instagram.caption}</p>
            <p className="text-pink-400 mt-4 font-mono text-sm">{content.instagram.hashtags?.join(" ")}</p>
          </PlatformCard>
        )}

        {/* LinkedIn */}
        {content.linkedin && (
          <PlatformCard 
            platform="LinkedIn" 
            icon={<Linkedin className="w-5 h-5" />} 
            color="text-blue-500 bg-blue-500/10 border-blue-500/20"
            contentStr={content.linkedin}
            onCopy={() => copyToClipboard(content.linkedin || '', 'li')}
            copied={copiedKey === 'li'}
          >
            <p className="text-white/90 whitespace-pre-wrap leading-relaxed">{content.linkedin}</p>
          </PlatformCard>
        )}

        {/* Facebook */}
        {content.facebook && (
          <PlatformCard 
            platform="Facebook" 
            icon={<Facebook className="w-5 h-5" />} 
            color="text-blue-600 bg-blue-600/10 border-blue-600/20"
            contentStr={content.facebook}
            onCopy={() => copyToClipboard(content.facebook || '', 'fb')}
            copied={copiedKey === 'fb'}
          >
            <p className="text-white/90 whitespace-pre-wrap leading-relaxed">{content.facebook}</p>
          </PlatformCard>
        )}

        {/* YouTube Shorts */}
        {content.youtube && (
          <div className="lg:col-span-2">
            <PlatformCard 
              platform="YouTube Shorts" 
              icon={<Youtube className="w-5 h-5" />} 
              color="text-red-500 bg-red-500/10 border-red-500/20"
              contentStr={`Title: ${content.youtube.title}\n\nDesc: ${content.youtube.desc}\n\nScript:\n${content.youtube.script}`}
              onCopy={() => copyToClipboard(`Title: ${content.youtube?.title}\n\nDesc: ${content.youtube?.desc}\n\nScript:\n${content.youtube?.script}`, 'yt')}
              copied={copiedKey === 'yt'}
            >
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs text-muted-foreground uppercase tracking-wider font-mono mb-1">Title</h4>
                  <p className="text-lg font-bold text-white">{content.youtube.title}</p>
                </div>
                <div>
                  <h4 className="text-xs text-muted-foreground uppercase tracking-wider font-mono mb-1">Description</h4>
                  <p className="text-white/80">{content.youtube.desc}</p>
                </div>
                <div className="p-4 bg-black/40 rounded-xl border border-white/5">
                  <h4 className="text-xs text-red-400 uppercase tracking-wider font-mono mb-3">Video Script / Prompts</h4>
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

function PlatformCard({ platform, icon, color, children, onCopy, copied }: { platform: string, icon: React.ReactNode, color: string, contentStr: string, children: React.ReactNode, onCopy: () => void, copied: boolean }) {
  return (
    <div className="glass-panel rounded-2xl flex flex-col h-full hover:border-white/20 transition-all">
      <div className={`p-4 border-b border-white/5 flex items-center justify-between`}>
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-lg ${color}`}>{icon}</div>
          <h3 className="font-display font-bold text-white">{platform}</h3>
        </div>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onCopy}
          className="text-muted-foreground hover:text-white hover:bg-white/10"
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
