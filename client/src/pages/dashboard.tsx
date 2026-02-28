import { useLatestTrend, useSyncTrends } from "@/hooks/use-trends";
import { useAssets } from "@/hooks/use-assets";
import { useGenerations } from "@/hooks/use-generations";
import { Activity, RefreshCw, AlertCircle, ArrowUpRight, TrendingUp, Target, Image as ImageIcon, MapPin, Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: trend, isLoading: loadingTrend } = useLatestTrend();
  const { mutate: syncTrends, isPending: isSyncing } = useSyncTrends();
  const { data: assets = [] } = useAssets();
  const { data: generations = [] } = useGenerations();

  const recentAssets = assets.slice(0, 4);
  const recentGenerations = generations.slice(0, 3);

  const avgNarrativeHeat = recentGenerations.length > 0
    ? Math.round(recentGenerations.reduce((sum, g) => {
        const c = g.content as Record<string, unknown>;
        return sum + (typeof c?.narrativeHeat === 'number' ? c.narrativeHeat : 65);
      }, 0) / recentGenerations.length)
    : null;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-fade-in-up">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-gradient">Intelligence Overview</h1>
          <p className="text-muted-foreground mt-2 font-mono text-sm">Real-time analysis & strategic alignment</p>
        </div>
        <Button 
          onClick={() => syncTrends()} 
          disabled={isSyncing}
          data-testid="button-sync-facebook"
          className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all font-medium rounded-xl px-6"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
          {isSyncing ? 'Syncing Intel...' : 'Sync Facebook Data'}
        </Button>
      </div>

      {/* Trend Analysis Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in-up stagger-1">
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group" data-testid="card-national-theme">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-10 -mt-10 transition-transform group-hover:scale-150 duration-700"></div>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 bg-primary/20 rounded-lg text-primary">
              <Activity className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-lg text-white">National Theme</h3>
          </div>
          {loadingTrend ? (
            <div className="h-16 flex items-center"><div className="w-full h-8 bg-white/5 animate-pulse rounded"></div></div>
          ) : (
            <p className="text-2xl font-display font-bold text-white leading-tight" data-testid="text-national-theme">
              {trend?.nationalTheme || "No active theme detected."}
            </p>
          )}
        </div>

        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group" data-testid="card-tone-trend">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-10 -mt-10 transition-transform group-hover:scale-150 duration-700"></div>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 bg-emerald-500/20 rounded-lg text-emerald-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-lg text-white">Tone Trend</h3>
          </div>
          {loadingTrend ? (
            <div className="h-16 flex items-center"><div className="w-full h-8 bg-white/5 animate-pulse rounded"></div></div>
          ) : (
            <p className="text-xl text-emerald-50 font-medium" data-testid="text-tone-trend">
              {trend?.toneTrend || "Awaiting data sync."}
            </p>
          )}
        </div>

        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group" data-testid="card-active-strategy">
          <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-full blur-3xl -mr-10 -mt-10 transition-transform group-hover:scale-150 duration-700"></div>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 bg-rose-500/20 rounded-lg text-rose-400">
              <Target className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-lg text-white">Active Strategy</h3>
          </div>
          {loadingTrend ? (
            <div className="h-16 flex items-center"><div className="w-full h-8 bg-white/5 animate-pulse rounded"></div></div>
          ) : (
            <p className="text-base text-rose-50/90 leading-relaxed" data-testid="text-active-strategy">
              {trend?.strategy || "Deploying default neutral engagement protocol."}
            </p>
          )}
        </div>
      </section>

      {/* Regional Opportunity + Narrative Heat */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in-up stagger-2">
        <div className="glass-panel p-6 rounded-2xl border-amber-500/20 relative overflow-hidden group" data-testid="card-regional-opportunity">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl -mr-10 -mt-10 transition-transform group-hover:scale-150 duration-700"></div>
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 bg-amber-500/20 rounded-lg text-amber-400">
              <MapPin className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-white">Regional Opportunity</h3>
          </div>
          {loadingTrend ? (
            <div className="h-10 bg-white/5 animate-pulse rounded"></div>
          ) : (
            <p className="text-amber-50/80 leading-relaxed" data-testid="text-regional-opportunity">
              {trend?.regionalOpportunity || "Run a trend sync to detect regional opportunities."}
            </p>
          )}
        </div>

        <div className="glass-panel p-6 rounded-2xl border-orange-500/20 relative overflow-hidden group" data-testid="card-narrative-heat">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full blur-3xl -mr-10 -mt-10 transition-transform group-hover:scale-150 duration-700"></div>
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 bg-orange-500/20 rounded-lg text-orange-400">
              <Flame className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-white">Narrative Heat Index</h3>
          </div>
          {avgNarrativeHeat !== null ? (
            <div className="flex items-end gap-3">
              <span className="text-4xl font-display font-bold text-orange-400" data-testid="text-narrative-heat">{avgNarrativeHeat}</span>
              <span className="text-muted-foreground font-mono text-sm pb-1">/100 avg across recent outputs</span>
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">Generate content to see heat index.</p>
          )}
          {avgNarrativeHeat !== null && (
            <div className="mt-3 w-full bg-white/5 rounded-full h-2 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-yellow-500 to-red-500 rounded-full transition-all duration-700"
                style={{ width: `${avgNarrativeHeat}%` }}
              />
            </div>
          )}
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4 animate-fade-in-up stagger-3">
        {/* Recent Assets */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold font-display text-white">Recent Assets</h2>
            <Link href="/assets" className="text-sm text-primary hover:text-primary/80 font-medium flex items-center gap-1" data-testid="link-view-all-assets">
              View All <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {recentAssets.length === 0 ? (
              <div className="col-span-full glass-panel p-8 rounded-2xl text-center flex flex-col items-center justify-center border-dashed" data-testid="empty-assets">
                <ImageIcon className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
                <p className="text-muted-foreground">No assets ingested yet.</p>
                <Link href="/assets" className="mt-3 text-primary text-sm hover:underline">Ingest your first asset</Link>
              </div>
            ) : (
              recentAssets.map(asset => (
                <Link key={asset.id} href={`/assets/${asset.id}`}>
                  <div className="group glass-panel rounded-2xl overflow-hidden hover:border-primary/50 transition-all duration-300 cursor-pointer" data-testid={`card-asset-${asset.id}`}>
                    <div className="aspect-video overflow-hidden">
                      <img 
                        src={asset.imageUrl} 
                        alt={asset.title || "Asset"} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        onError={(e) => (e.currentTarget.src = "https://images.unsplash.com/photo-1555848962-6e79363ec58f?w=800&auto=format&fit=crop&q=60")}
                      />
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold text-white truncate">{asset.title || "Untitled Asset"}</h3>
                      <p className="text-xs text-muted-foreground mt-1 font-mono">{asset.audienceType || "General"} • {asset.politicalSensitivity || "Unknown"}</p>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>

        {/* Recent Generations */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold font-display text-white">Latest Outputs</h2>
          </div>
          <div className="space-y-4">
            {recentGenerations.length === 0 ? (
               <div className="glass-panel p-8 rounded-2xl text-center flex flex-col items-center justify-center border-dashed" data-testid="empty-generations">
                 <AlertCircle className="w-12 h-12 text-muted-foreground mb-4 opacity-50" />
                 <p className="text-muted-foreground">No content generated yet.</p>
               </div>
            ) : (
              recentGenerations.map(gen => {
                const c = gen.content as Record<string, unknown>;
                const heat = typeof c?.narrativeHeat === 'number' ? c.narrativeHeat : null;
                return (
                  <Link key={gen.id} href={`/generations/${gen.id}`}>
                    <div className="glass-panel p-5 rounded-2xl hover:border-primary/50 transition-all duration-300 flex justify-between items-center group cursor-pointer" data-testid={`card-generation-${gen.id}`}>
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="px-2.5 py-0.5 rounded text-xs font-mono bg-primary/20 text-primary uppercase font-bold tracking-wider">
                            {gen.alignmentMode} Mode
                          </span>
                          <span className="text-xs text-muted-foreground">Intensity: {gen.intensity}/5</span>
                        </div>
                        <p className="text-sm text-white/80 line-clamp-1">Generation based on Asset #{gen.assetId}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className="text-2xl font-bold text-white group-hover:text-primary transition-colors">{gen.engagementScore || 85}</span>
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono">Proj. Score</span>
                        {heat !== null && (
                          <span className="text-xs font-mono text-orange-400">Heat: {heat}</span>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
