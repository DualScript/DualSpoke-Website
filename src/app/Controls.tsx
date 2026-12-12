"use client";
import { useEffect, useRef, useState } from "react";

export function Navigation() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function close(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);
  return (
    <>
      <button
        id="menu"
        ref={toggle}
        aria-expanded={open}
        aria-controls="nav"
        onClick={() => setOpen(!open)}
      >
        {open ? "Close" : "Menu"}
      </button>
      <nav
        id="nav"
        className={open ? "open" : ""}
        onClick={() => setOpen(false)}
      >
        <a href="#products">Products</a>
        <a href="#approach">Our approach</a>
        <a className="contact-link" href="#contact">
          Get in touch
        </a>
      </nav>
    </>
  );
}

const email = "info@dualspoke.com";
export function Contact() {
  const [message, setMessage] = useState("");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setMessage("Email copied");
    } catch {
      setMessage("Select the email to copy it manually.");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(""), 2500);
  }
  return (
    <div className="email">
      <a href={"mailto:" + email}>{email}</a>
      <button
        id="copy"
        aria-label="Copy email address"
        title="Copy email address"
        onClick={copy}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <rect x="8" y="8" width="13" height="13" rx="2" />
          <path d="M4 16H3V3h13v1" />
        </svg>
      </button>
      <span role="status" id="copied">
        {message}
      </span>
    </div>
  );
}
