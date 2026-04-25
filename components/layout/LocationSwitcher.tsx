"use client";

import { useEffect, useState } from "react";
import { MapPin, ChevronDown, Loader2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Location {
  _id: string;
  name: string;
  city: string;
  isPrimary: boolean;
}

export default function LocationSwitcher() {
  const [locations, setLocations] = useState<Location[]>([]);
  const [selected, setSelected] = useState<Location | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/locations")
      .then((res) => res.json())
      .then((data) => {
        const locs = data.locations || [];
        setLocations(locs);
        const primary = locs.find((l: Location) => l.isPrimary) || locs[0] || null;
        setSelected(primary);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5">
        <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
        <span className="text-sm text-gray-400">Loading...</span>
      </div>
    );
  }

  if (!selected) {
    return (
      <div className="flex items-center gap-2 px-3 py-1.5">
        <MapPin className="w-4 h-4 text-gray-400" />
        <span className="text-sm text-gray-400">No locations</span>
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(buttonVariants({ variant: "ghost" }), "flex items-center gap-2 text-left h-auto py-1.5")}
        id="location-switcher"
      >
        <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
        <div className="hidden sm:block">
          <p className="text-sm font-medium text-gray-700 leading-none">{selected.name}</p>
          <p className="text-xs text-gray-400 mt-0.5">{selected.city}</p>
        </div>
        <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        {locations.map((loc) => (
          <DropdownMenuItem
            key={loc._id}
            onClick={() => setSelected(loc)}
            className="flex items-center gap-3 py-2.5"
          >
            <MapPin className="w-4 h-4 text-gray-400" />
            <div>
              <p className="text-sm font-medium">{loc.name}</p>
              <p className="text-xs text-gray-400">{loc.city}</p>
            </div>
            {loc.isPrimary && (
              <span className="ml-auto text-[10px] font-medium text-brand-600 bg-brand-50 px-1.5 py-0.5 rounded">
                Primary
              </span>
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}