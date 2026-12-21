import { useRef } from "react";
import { Camera, CheckCircle, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { validateImageFile } from "@/lib/imageValidator";

interface IDPhotoUploadProps {
  side: "front" | "back";
  photoPreview: string | null;
  isScanning: boolean;
  scanComplete: boolean;
  onPhotoSelected: (file: File, preview: string) => void;
  onPhotoRemoved: () => void;
}

const IDPhotoUpload = ({
  side,
  photoPreview,
  isScanning,
  scanComplete,
  onPhotoSelected,
  onPhotoRemoved,
}: IDPhotoUploadProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const label = side === "front" ? "Front of ID" : "Back of ID";
  const description = side === "front"
    ? "Front photo recommended. Show the photo and name clearly."
    : "Back photo optional. Add it if extra details are visible.";
  const helpId = `photo-help-${side}`;

  const handlePhotoChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Choose an image up to 5 MB");
      return;
    }

    const isValidImage = await validateImageFile(file);
    if (!isValidImage) {
      toast.error("Choose a valid JPEG, PNG, GIF, or WebP image.");
      return;
    }

    if (photoPreview) URL.revokeObjectURL(photoPreview);
    const preview = URL.createObjectURL(file);
    onPhotoSelected(file, preview);
  };

  const removePhoto = () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    onPhotoRemoved();
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-foreground">
        <Camera className="h-4 w-4 text-primary" aria-hidden="true" />
        <span>{label}</span>
        {side === "front" ? (
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">Recommended</span>
        ) : (
          <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">Optional</span>
        )}
        {scanComplete && (
          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
            <CheckCircle className="h-3 w-3" aria-hidden="true" />
            Photo added
          </span>
        )}
      </div>

      <div className="relative rounded-2xl border border-border bg-background p-3 transition-colors hover:border-primary/40">
        {isScanning && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-2xl bg-background/90 backdrop-blur-sm" role="status" aria-live="polite">
            <Loader2 className="mb-2 h-7 w-7 animate-spin text-primary" aria-hidden="true" />
            <p className="text-sm font-medium text-foreground">Reading {label.toLowerCase()}…</p>
            <p className="mt-1 text-xs text-muted-foreground">You can review or edit any details later.</p>
          </div>
        )}

        {photoPreview ? (
          <div className="space-y-3">
            <img src={photoPreview} alt={`${label} preview`} className="mx-auto max-h-44 rounded-xl object-contain" />
            <div className="flex flex-wrap justify-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} className="gap-1.5">
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                Replace photo
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={removePhoto} className="gap-1.5 text-muted-foreground">
                <X className="h-3.5 w-3.5" aria-hidden="true" />
                Remove
              </Button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-describedby={helpId}
            className="flex min-h-40 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-border px-4 py-5 text-center transition-colors hover:border-primary/45 hover:bg-primary/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Upload className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="mt-3 text-sm font-semibold text-foreground">Choose {side} photo</span>
            <span className="mt-1 text-xs leading-5 text-muted-foreground">Take a photo or choose one from this device</span>
            <span id={helpId} className="mt-2 text-[11px] leading-4 text-muted-foreground">{description} JPEG, PNG, GIF or WebP · Up to 5 MB</span>
          </button>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/gif,image/webp"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={handlePhotoChange}
        />
      </div>
    </div>
  );
};

export default IDPhotoUpload;
