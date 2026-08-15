import { createBrowserRouter } from "react-router";
import { RootLayout } from "@/app/routes/root";
import { HomePage } from "@/app/routes/home";
import { VenueDetailPage } from "@/app/routes/venue-detail";
import { MealsPage } from "@/app/routes/meals";
import { venues } from "@/data/schema";

export const router = createBrowserRouter(
  [
    {
      path: "/",
      Component: RootLayout,
      children: [
        {
          index: true,
          Component: HomePage,
        },
        {
          path: "venue/:venueId",
          Component: VenueDetailPage,
          loader: ({ params }) => {
            const venue = venues.find((v) => v.id === params.venueId);
            if (!venue) {
              throw new Response("المكان غير موجود", { status: 404 });
            }
            return venue;
          },
        },
        {
          path: "meals",
          Component: MealsPage,
        },
      ],
    },
  ],
  {
    basename: "/camps-database-2025",
  },
);
