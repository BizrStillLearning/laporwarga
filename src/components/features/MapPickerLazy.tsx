"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/Skeleton";

export type { LatLng } from "./MapPicker";

export const MapPickerLazy = dynamic(() => import("./MapPicker"), {
  ssr: false,
  loading: () => <Skeleton className="h-full w-full rounded-none" />,
});
