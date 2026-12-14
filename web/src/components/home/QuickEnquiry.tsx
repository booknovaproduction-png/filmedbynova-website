"use client";

import { useEffect, useRef, useState } from "react";
import { BookLink } from "@/components/booking/BookingProvider";
import { EnquiryForm } from "@/components/booking/RequestForm";
import { CheckIcon } from "@/components/ui/icons";
import styles from "./Contact.module.css";

/** The short enquiry form in the contact section. Once it is sent, a thank-you takes its place. */
export function QuickEnquiry() {
  const [sent, setSent] = useState<string | null>(null);
  const done = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (sent) done.current?.focus({ preventScroll: true });
  }, [sent]);

  if (sent) {
    return (
      <div className={styles.done} ref={done} tabIndex={-1} role="status">
        <CheckIcon />
        <h3 className="h3">Got it.</h3>
        <p>{sent}</p>
      </div>
    );
  }

  return (
    <>
      <h3 className="sr">Send a quick enquiry</h3>
      <EnquiryForm
        onSent={setSent}
        aside={
          <BookLink className="tlink quiet" data-track="book_contact">
            Or book a package
          </BookLink>
        }
      />
    </>
  );
}
