import { PhotoLayout } from "@/types";

export const LAYOUTS: PhotoLayout[] = [
  {
    id: "classic-strip",
    name: "Classic Strip",
    poses: 3,
    previewUrl: "/layouts/classic-3.png",
    aspectRatio: 1 / 3,
    tag: "POPULAR",
    size: "6 x 2 Strip",
    columns: 1,
  },
  {
    id: "grid-2x2",
    name: "Grid Selection",
    poses: 4,
    previewUrl: "/layouts/grid-2x2.png",
    aspectRatio: 1 / 1.5,
    tag: "NEW",
    size: "4 x 6 Grid",
    columns: 2,
  },
  {
    id: "quad-strip",
    name: "Vertical Quad",
    poses: 4,
    previewUrl: "/layouts/modern-4.png",
    aspectRatio: 1 / 4,
    tag: "TRENDING",
    size: "6 x 2 Strip",
    columns: 1,
  },
  {
    id: "mono-portrait",
    name: "Solo Portrait",
    poses: 1,
    previewUrl: "/layouts/solo.png",
    aspectRatio: 3 / 4,
    tag: "RETRO",
    size: "4 x 6 Single",
    columns: 1,
  },
  {
    id: "mixed-layout",
    name: "Duo Pack",
    poses: 2,
    previewUrl: "/layouts/duo.png",
    aspectRatio: 1 / 2,
    tag: "NEW",
    size: "6 x 2 Strip",
    columns: 1,
  },
];


