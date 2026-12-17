import type { Education, OffTheClockItem } from "@/types";

export const education: Education = {
  institution: "Chandigarh University",
  degree: "Bachelor of Engineering",
  field: "Computer Science and Engineering",
  start: "2020-08",
  end: "2024-06",
  display: "August 2020 – June 2024",
  location: "Mohali, Punjab, India",
  highlights: [
    "4th place at the Namma Yatri Open Mobility Challenge against 1,000+ teams",
    "Published an open-source npm package adopted by developers worldwide",
    "Authored technical blogs read by 2,000+ engineers",
  ],
};

/**
 * "Off the Clock" photo previews.
 *
 * No hobbies or personal photographs were supplied, so this stays empty
 * rather than inventing preferences. Add entries to enable the
 * text-triggered preview interaction on /about:
 *
 * {
 *   id: "hobby-id",
 *   label: "Hobby name",
 *   image: "/images/off-the-clock/hobby.jpg",
 *   alt: "Describe the photo",
 *   caption: "Optional caption",
 * }
 */
export const offTheClock: OffTheClockItem[] = [];
