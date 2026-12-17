"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PrintButton() {
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => window.print()}
      title="Print this page (the PDF viewer may not print on all browsers)"
    >
      <Printer />
      Print page
    </Button>
  );
}
