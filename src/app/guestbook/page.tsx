import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { GuestbookClient } from "@/components/guestbook/guestbook-client";

export const metadata: Metadata = {
  title: "Guestbook",
  description:
    "Leave a note in Md Anas Sabah's guestbook — sign in with GitHub or Google to say hello, share feedback or like notes from other visitors.",
  alternates: { canonical: "/guestbook" },
};

export default function GuestbookPage() {
  return (
    <div className="container-page pb-16 pt-8">
      <PageHeader
        title="Say hello"
        description="A little corner of the site for visitors. Sign in with GitHub or Google to leave a note, edit it later, or like notes you enjoyed."
      />
      <GuestbookClient />
    </div>
  );
}
