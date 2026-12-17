"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import { siteConfig } from "@/config/site";
import { usePreferences } from "@/components/layout/preferences-provider";

/**
 * Circular avatar overlapping the cover banner. Shows the illustrated
 * portrait first and crossfades to Anas's real photograph on click.
 */
export function ProfileAvatar() {
  const [showPhoto, setShowPhoto] = useState(false);
  const reduceMotion = useReducedMotion();
  const { playSound, haptic } = usePreferences();

  const toggle = () => {
    setShowPhoto((v) => !v);
    playSound("toggle");
    haptic(8);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={showPhoto}
      aria-label={
        showPhoto
          ? "Showing profile photograph. Click to show illustrated avatar."
          : "Showing illustrated avatar. Click to reveal profile photograph."
      }
      title={showPhoto ? "Back to illustrated avatar" : "Reveal the real photo"}
      className="group relative block size-[100px] shrink-0 overflow-hidden rounded-full border-[4px] border-background bg-surface shadow-[0_4px_16px_-4px_rgba(16,24,24,0.18)] outline-none transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:size-[112px]"
    >
      <Image
        src={siteConfig.avatar.illustrated}
        alt="Illustrated avatar of Md Anas Sabah"
        fill
        priority
        quality={95}
        sizes="(max-width: 640px) 200px, 224px"
        className={`object-cover transition-opacity duration-500 ${
          showPhoto ? "opacity-0" : "opacity-100"
        }`}
      />
      <motion.span
        className="absolute inset-0"
        initial={false}
        animate={{
          opacity: showPhoto ? 1 : 0,
          scale: reduceMotion ? 1 : showPhoto ? 1 : 1.08,
        }}
        transition={{ duration: reduceMotion ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}
      >
        <Image
          src={siteConfig.avatar.photo}
          alt="Md Anas Sabah"
          fill
          priority
          quality={95}
          sizes="(max-width: 640px) 200px, 224px"
          className="object-cover object-[50%_18%]"
        />
      </motion.span>
    </button>
  );
}
