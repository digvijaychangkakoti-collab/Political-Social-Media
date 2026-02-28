import { useState } from "react";
import { useAssets, useCreateAsset } from "@/hooks/use-assets";
import { Link } from "wouter";
import { Plus, Image as ImageIcon, MapPin, Users, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";

export default function Assets() {
  const { data: assets = [], isLoading } = useAssets();
  const { mutate: createAsset, isPending: isCreating } = useCreateAsset();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Form State
  const [imageUrl, setImageUrl] = useState("");
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [audienceType, setAudienceType] = useState("General Public");
  const [politicalSensitivity, setPoliticalSensitivity] = useState("Moderate");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createAsset(
      { imageUrl, title, location, audienceType, politicalSensitivity },
      {
        onSuccess: () => {
          setIsDialogOpen(false);
          setImageUrl("");
          setTitle("");
          setLocation("");
        }
      }
    );
  };

  return (
    <div className="p-8 max-w-7xl mx-auto animate-fade-in-up">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-gradient">Asset Library</h1>
          <p className="text-muted-foreground mt-2 font-mono text-sm">Ingest and analyze source material</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl shadow-lg shadow-primary/20">
              <Plus className="w-5 h-5 mr-2" />
              Ingest Asset
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] glass-panel border-border">
            <DialogHeader>
              <DialogTitle className="text-2xl font-display text-white">Ingest New Asset</DialogTitle>
              <DialogDescription className="text-muted-foreground text-sm">
                Provide an image URL and metadata. AI Vision will automatically analyze the content.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 mt-4">
              <div className="space-y-2">
                <Label htmlFor="imageUrl" className="text-white/80">Image URL</Label>
                <Input 
                  id="imageUrl" 
                  value={imageUrl} 
                  onChange={(e) => setImageUrl(e.target.value)} 
                  placeholder="https://example.com/image.jpg"
                  required
                  className="bg-background/50 border-white/10 text-white focus-visible:ring-primary"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="title" className="text-white/80">Event/Context Title</Label>
                <Input 
                  id="title" 
                  value={title} 
                  onChange={(e) => setTitle(e.target.value)} 
                  placeholder="Rally in Ohio"
                  className="bg-background/50 border-white/10 text-white focus-visible:ring-primary"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="location" className="text-white/80">Location</Label>
                  <Input 
                    id="location" 
                    value={location} 
                    onChange={(e) => setLocation(e.target.value)} 
                    placeholder="Columbus, OH"
                    className="bg-background/50 border-white/10 text-white focus-visible:ring-primary"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-white/80">Target Audience</Label>
                  <Select value={audienceType} onValueChange={setAudienceType}>
                    <SelectTrigger className="bg-background/50 border-white/10 text-white focus:ring-primary">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border text-white">
                      <SelectItem value="Gen Z">Gen Z</SelectItem>
                      <SelectItem value="Millennials">Millennials</SelectItem>
                      <SelectItem value="Grassroots">Grassroots</SelectItem>
                      <SelectItem value="Policy Experts">Policy Experts</SelectItem>
                      <SelectItem value="General Public">General Public</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-white/80">Political Sensitivity</Label>
                <Select value={politicalSensitivity} onValueChange={setPoliticalSensitivity}>
                  <SelectTrigger className="bg-background/50 border-white/10 text-white focus:ring-primary">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border text-white">
                    <SelectItem value="Safe">Safe</SelectItem>
                    <SelectItem value="Moderate">Moderate</SelectItem>
                    <SelectItem value="Assertive">Assertive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" disabled={isCreating} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl">
                {isCreating ? "Processing..." : "Ingest Asset"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => (
            <div key={i} className="glass-panel h-[320px] rounded-2xl animate-pulse bg-white/5"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {assets.map((asset, i) => (
            <Link key={asset.id} href={`/assets/${asset.id}`}>
              <div className="glass-panel rounded-2xl overflow-hidden group cursor-pointer hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 animate-fade-in-up" style={{ animationDelay: `${i * 100}ms` }}>
                <div className="aspect-[4/3] relative overflow-hidden bg-black/50">
                  <img 
                    src={asset.imageUrl} 
                    alt={asset.title || "Asset"} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    onError={(e) => (e.currentTarget.src = "https://images.unsplash.com/photo-1555848962-6e79363ec58f?w=800&auto=format&fit=crop&q=60")}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent"></div>
                  <div className="absolute bottom-3 left-3 right-3">
                    <h3 className="text-white font-bold truncate drop-shadow-md">{asset.title || "Untitled"}</h3>
                    <p className="text-xs text-white/70 font-mono mt-1 flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {asset.location || "Unknown Location"}
                    </p>
                  </div>
                </div>
                <div className="p-4 bg-card/40 backdrop-blur-sm border-t border-white/5">
                  <div className="flex flex-col gap-2 text-xs font-mono">
                    <div className="flex items-center justify-between text-muted-foreground">
                      <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> Audience</span>
                      <span className="text-white">{asset.audienceType || "N/A"}</span>
                    </div>
                    <div className="flex items-center justify-between text-muted-foreground">
                      <span className="flex items-center gap-1.5"><Shield className="w-3.5 h-3.5" /> Sensitivity</span>
                      <span className={`${asset.politicalSensitivity === 'Assertive' ? 'text-rose-400' : asset.politicalSensitivity === 'Moderate' ? 'text-blue-400' : 'text-emerald-400'}`}>
                        {asset.politicalSensitivity || "N/A"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
