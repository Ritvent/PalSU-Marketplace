import { Card } from "@/components/ui/card";
import { MapPin, Buildings } from "@phosphor-icons/react/dist/ssr";

const suggestedSpots = [
  "Library",
  "Canteen",
  "Main Building Lobby",
];

interface MeetupInfoProps {
  spots?: string[];
}

export function MeetupInfo({ spots }: MeetupInfoProps) {
  const displaySpots = spots && spots.length > 0 ? spots : suggestedSpots;

  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-accent/30 border-primary/20 p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="rounded-full bg-primary/10 p-2 shrink-0">
          <MapPin className="size-5 text-primary" />
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-foreground text-sm tracking-wider">
            Meetups arranged on PSU Campus only
          </h4>
          <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
            For your safety, all transactions should be done within the campus.
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 pl-11">
        {displaySpots.map((spot) => (
          <div
            key={spot}
            className="flex items-center gap-1.5 rounded-md border border-muted bg-background px-2 py-1 text-xs font-medium text-foreground shadow-sm"
          >
            <Buildings className="size-3.5 text-muted-foreground" />
            {spot}
          </div>
        ))}
      </div>
    </div>
  );
}
