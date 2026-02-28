import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { useAsset } from "@/hooks/use-assets";
import { useCreateGeneration } from "@/hooks/use-generations";
import { ArrowLeft, Sparkles, Sliders, Hash, Activity, Eye, Users, MapPin, MessageSquare, Shield, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

interface AiAnalysis {
  eventType?: string;
  mood?: string;
  peopleCount?: string;
  environment?: string;
  context?: string;
  visibleText?: string;
  messagingOpportunity?: string;
  leadershipFraming?: string;
}

export default function AssetDetail() {
  const [, params] = useRoute("/assets/:id");
  const assetId = parseInt(params?.id || "0", 10);
  const [, setLocation] = useLocation();
  
  const { data: asset, isLoading } = useAsset(assetId);
  const { mutate: generateContent, isPending: isGenerating } = useCreateGeneration();

  const [alignmentMode, setAlignmentMode] = useState("Adaptive");
  const [intensity, setIntensity] = useState([3]);
  const [useEmoji, setUseEmoji] = useState(true);

  if (isLoading) return (
    <div className="p-8 max-w-7xl mx-auto flex justify-center">
      <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
    </div>
  );
  if (!asset) return <div className="p-8 max-w-7xl mx-auto text-white">Asset not found.</div>;

  const aiAnalysis = (asset.aiAnalysis || {}) as AiAnalysis;

  const handleGenerate = () => {
    generateContent(
      { assetId: asset.id, alignmentMode, intensity: intensity[0], useEmoji },
      { onSuccess: (data) => setLocation(`/generations/${data.id}`) }
    );
  };

  const analysisItems = [
    { icon: <Eye className="w-4 h-4" />, label: "Event Type", value: aiAnalysis.eventType },
    { icon: <Activity className="w-4 h-4" />, label: "Mood", value: aiAnalysis.mood },
    { icon: <Users className="w-4 h-4" />, label: "People Count", value: aiAnalysis.peopleCount },
    { icon: <MapPin className="w-4 h-4" />, label: "Environment", value: aiAnalysis.environment },
    { icon: <FileText className="w-4 h-4" />, label: "Visible Text", value: aiAnalysis.visibleText },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-fade-in-up">
      <Link href="/assets" className="inline-flex items-center gap-2 text-muted-foreground hover:text-white transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Library
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Asset Context */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl shadow-black/50">
            <div className="aspect-[16/9] relative">
              <img 
                src={asset.imageUrl} 
                alt={asset.title || "Asset"} 
                className="w-full h-full object-cover"
                onError={(e) => (e.currentTarget.src = "https://images.unsplash.com/photo-1555848962-6e79363ec58f?w=1200&auto=format&fit=crop&q=60")}
              />
            </div>
            <div className="p-8">
              <h1 className="text-3xl font-display font-bold text-white mb-4">{asset.title || "Untitled Asset"}</h1>
              <div className="grid grid-cols-2 gap-6 pt-4 border-t border-white/10 font-mono text-sm">
                <div>
                  <p className="text-muted-foreground mb-1">Location</p>
                  <p className="text-white font-semibold">{asset.location || "Unknown"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1">Target Audience</p>
                  <p className="text-primary font-semibold">{asset.audienceType || "General"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1">Political Sensitivity</p>
                  <p className={`font-semibold ${asset.politicalSensitivity === 'Assertive' ? 'text-rose-400' : asset.politicalSensitivity === 'Moderate' ? 'text-blue-400' : 'text-emerald-400'}`}>
                    {asset.politicalSensitivity || "Moderate"}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground mb-1">Ingestion Date</p>
                  <p className="text-white font-semibold">{asset.createdAt ? new Date(asset.createdAt).toLocaleDateString() : "N/A"}</p>
                </div>
              </div>
            </div>
          </div>

          {/* AI Vision Analysis */}
          {Object.values(aiAnalysis).some(Boolean) && (
            <div className="glass-panel p-6 rounded-2xl space-y-4" data-testid="card-ai-analysis">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-violet-500/20 rounded-lg text-violet-400">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-display font-bold text-white">AI Vision Analysis</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {analysisItems.map(item => item.value && (
                  <div key={item.label} className="flex items-start gap-3 p-3 rounded-xl bg-black/20 border border-white/5">
                    <span className="text-violet-400 mt-0.5 flex-shrink-0">{item.icon}</span>
                    <div>
                      <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider">{item.label}</p>
                      <p className="text-white text-sm mt-0.5">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              {aiAnalysis.context && (
                <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
                  <div className="flex items-start gap-3">
                    <MessageSquare className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider mb-1">Context Summary</p>
                      <p className="text-white/90 text-sm leading-relaxed">{aiAnalysis.context}</p>
                    </div>
                  </div>
                </div>
              )}

              {aiAnalysis.messagingOpportunity && (
                <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                  <div className="flex items-start gap-3">
                    <Shield className="w-4 h-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider mb-1">Messaging Opportunity</p>
                      <p className="text-white/90 text-sm leading-relaxed">{aiAnalysis.messagingOpportunity}</p>
                    </div>
                  </div>
                </div>
              )}

              {aiAnalysis.leadershipFraming && (
                <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20">
                  <div className="flex items-start gap-3">
                    <Activity className="w-4 h-4 text-amber-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground font-mono uppercase tracking-wider mb-1">Leadership Framing</p>
                      <p className="text-white/90 text-sm leading-relaxed">{aiAnalysis.leadershipFraming}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Generator Controls */}
        <div className="lg:col-span-5">
          <div className="glass-panel p-8 rounded-2xl border-primary/20 sticky top-8">
            <div className="flex items-center gap-3 mb-8">
              <div className="p-2.5 bg-primary/20 rounded-lg text-primary">
                <Sparkles className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-display font-bold text-white">Action Studio</h2>
            </div>

            <div className="space-y-8">
              {/* Alignment Mode */}
              <div className="space-y-4">
                <Label className="text-base text-white/90 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-primary" /> Strategy Alignment
                </Label>
                <RadioGroup value={alignmentMode} onValueChange={setAlignmentMode} className="space-y-3" data-testid="radio-alignment-mode">
                  {[
                    { mode: 'Strict', desc: 'Mirror national narrative' },
                    { mode: 'Adaptive', desc: 'Adapt to regional context' },
                    { mode: 'Independent', desc: 'Original messaging' },
                  ].map(({ mode, desc }) => (
                    <div 
                      key={mode} 
                      className={`flex items-center space-x-3 border ${alignmentMode === mode ? 'border-primary bg-primary/10' : 'border-white/10 hover:bg-white/5'} p-4 rounded-xl cursor-pointer transition-colors`} 
                      onClick={() => setAlignmentMode(mode)}
                      data-testid={`option-alignment-${mode.toLowerCase()}`}
                    >
                      <RadioGroupItem value={mode} id={mode} className="border-white/50 text-primary" />
                      <div className="flex-1">
                        <Label htmlFor={mode} className="cursor-pointer font-medium text-white">{mode} Mode</Label>
                        <p className="text-xs text-muted-foreground font-mono mt-0.5">{desc}</p>
                      </div>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              {/* Intensity Slider */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <Label className="text-base text-white/90 flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-primary" /> Rhetorical Intensity
                  </Label>
                  <span className="font-mono text-primary font-bold" data-testid="text-intensity-value">{intensity[0]}/5</span>
                </div>
                <Slider 
                  value={intensity} 
                  onValueChange={setIntensity} 
                  max={5} 
                  min={1} 
                  step={1}
                  data-testid="slider-intensity"
                  className="py-4 [&_[role=slider]]:border-primary [&_[role=slider]]:bg-white [&_.bg-primary]:bg-primary"
                />
                <div className="flex justify-between text-xs font-mono text-muted-foreground">
                  <span>Measured</span>
                  <span>Aggressive</span>
                </div>
              </div>

              {/* Emoji Toggle */}
              <div className="flex items-center justify-between p-4 border border-white/10 rounded-xl bg-black/20">
                <div className="space-y-0.5">
                  <Label className="text-base text-white/90 flex items-center gap-2">
                    <Hash className="w-4 h-4 text-primary" /> Emoji & Formatting
                  </Label>
                  <p className="text-xs text-muted-foreground">Include emojis in generated outputs</p>
                </div>
                <Switch 
                  checked={useEmoji} 
                  onCheckedChange={setUseEmoji}
                  data-testid="switch-use-emoji"
                  className="data-[state=checked]:bg-primary" 
                />
              </div>

              <Button 
                onClick={handleGenerate}
                disabled={isGenerating}
                data-testid="button-generate-campaign"
                className="w-full py-6 text-lg bg-gradient-to-r from-primary to-indigo-600 hover:from-primary/90 hover:to-indigo-600/90 text-white font-bold rounded-xl shadow-[0_0_40px_-10px_rgba(59,130,246,0.5)] transition-all hover:scale-[1.02]"
              >
                {isGenerating ? (
                  <><Sparkles className="w-5 h-5 mr-2 animate-spin" /> Synthesizing Content...</>
                ) : (
                  <><Sparkles className="w-5 h-5 mr-2" /> Generate Campaign</>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
