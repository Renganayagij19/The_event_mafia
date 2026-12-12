import homeBirthday from "@/assets/illustrative/home-birthday.webp.asset.json";
import homeCorporate from "@/assets/illustrative/home-corporate.webp.asset.json";
import homeSchool from "@/assets/illustrative/home-school.webp.asset.json";
import homeCollege from "@/assets/illustrative/home-college.webp.asset.json";
import homeSports from "@/assets/illustrative/home-sports.webp.asset.json";
import homeEntertainment from "@/assets/illustrative/home-entertainment.webp.asset.json";
import eventsBirthday from "@/assets/illustrative/events-birthday.webp.asset.json";
import eventsCorporate from "@/assets/illustrative/events-corporate.webp.asset.json";
import eventsSchool from "@/assets/illustrative/events-school.webp.asset.json";
import eventsCollege from "@/assets/illustrative/events-college.webp.asset.json";
import eventsSports from "@/assets/illustrative/events-sports.webp.asset.json";
import eventsEntertainment from "@/assets/illustrative/events-entertainment.webp.asset.json";

export type IllustrativeImage = { url: string; alt: string };

/**
 * Commercially usable illustrative photography, not Event Mafia project work.
 * Free to use under the Unsplash License: https://unsplash.com/license
 * Source photo IDs: 1464349095431-e9a21285b5f3, 1540575467063-178a50c2df87,
 * 1577896851231-70ef18881754, 1523580846011-d3a5bc25702b,
 * 1461896836934-ffe607ba8211, 1501386761578-eac5c94b800a,
 * 1530103862676-de8c9debad1d, 1515187029135-18ee286d815b,
 * 1427504494785-3a9ca7044f45, 1524178232363-1fb2b075b655,
 * 1517649763962-0c623066013b, 1470229722913-7c0e2dbbafd3.
 */
export const HOME_ILLUSTRATIONS: Record<string, IllustrativeImage> = {
  "Birthdays & Celebrations": { url: homeBirthday.url, alt: "Colourful celebration cake with candles and sprinkles; illustrative photograph" },
  "Corporate Events": { url: homeCorporate.url, alt: "Audience seated at a professional conference; illustrative photograph" },
  "School Events": { url: homeSchool.url, alt: "Teacher and pupils taking part in a classroom activity; illustrative photograph" },
  "College Events": { url: homeCollege.url, alt: "Graduate celebrating with classmates at a college ceremony; illustrative photograph" },
  "Sports Events": { url: homeSports.url, alt: "Athlete poised at the starting blocks on a running track; illustrative photograph" },
  Entertainment: { url: homeEntertainment.url, alt: "Excited audience enjoying a live entertainment event; illustrative photograph" },
};

export const EVENT_ILLUSTRATIONS: Record<string, IllustrativeImage> = {
  "Birthdays & Celebrations": { url: eventsBirthday.url, alt: "Colourful balloons arranged for a birthday celebration; illustrative photograph" },
  "Corporate Events": { url: eventsCorporate.url, alt: "Professional team participating in a group discussion; illustrative photograph" },
  "School Events": { url: eventsSchool.url, alt: "Student walking through a school library; illustrative photograph" },
  "College Events": { url: eventsCollege.url, alt: "Students attending a presentation in a college lecture hall; illustrative photograph" },
  "Sports Events": { url: eventsSports.url, alt: "Cyclists competing together in a road race; illustrative photograph" },
  Entertainment: { url: eventsEntertainment.url, alt: "Concert audience beneath dramatic golden stage lighting; illustrative photograph" },
};
