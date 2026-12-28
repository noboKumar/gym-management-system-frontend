"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Mail, Phone } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { gymConfig } from "@/features/public-website/config/gym-config";

const contactSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name."),
  email: z.string().trim().email("Please enter a valid email address."),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters."),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactSection() {
  const [submitted, setSubmitted] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      fullName: "",
      email: "",
      message: "",
    },
  });

  const onSubmit = () => {
    setSubmitted(true);
    reset();
  };

  return (
    <section
      id="contact"
      className="border-t border-zinc-800 bg-zinc-950 py-24 text-white sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-[0.2em] text-orange-400 uppercase">
                Contact Us
              </p>
              <h2 className="font-heading text-[clamp(2.25rem,4.5vw,3.5rem)] font-bold leading-[0.98] tracking-tight uppercase">
                Start a conversation.
              </h2>
              <p className="text-sm leading-relaxed text-zinc-400 sm:text-base">
                Book a private facility walkthrough, ask about personal
                coaching, or inquire about corporate plans.
              </p>
            </div>

            <div className="space-y-3 border-t border-zinc-800 pt-6 text-sm text-zinc-300">
              <p className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-orange-400" aria-hidden="true" />
                <span>{gymConfig.phone}</span>
              </p>
              <p className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-orange-400" aria-hidden="true" />
                <span>{gymConfig.email}</span>
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-heading text-xl font-semibold tracking-wide text-white uppercase">
                Send an Inquiry
              </h3>
              <span className="rounded-md border border-zinc-700 bg-zinc-900 px-2 py-0.5 text-[11px] text-zinc-400">
                Demo Validation Only
              </span>
            </div>
            <p className="mt-1 text-xs text-zinc-400">
              Frontend validation preview — submissions are not transmitted
              until connected to the Express backend.
            </p>

            {submitted ? (
              <div
                role="status"
                className="mt-6 flex items-start gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-300"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-medium">Form validated (Demo Preview)</p>
                  <p className="mt-1 text-emerald-300/80">
                    No message was sent because backend API integration is not
                    yet connected.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-2 font-medium underline"
                  >
                    Send another preview
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="mt-6 space-y-4"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <FormField
                    id="contact-name"
                    label="Full Name"
                    required
                    error={errors.fullName?.message}
                    className="[&_label]:text-zinc-200"
                  >
                    <Input
                      id="contact-name"
                      placeholder="Alex Carter"
                      className="border-zinc-800 bg-zinc-950 text-white placeholder:text-zinc-500"
                      {...register("fullName")}
                    />
                  </FormField>

                  <FormField
                    id="contact-email"
                    label="Email"
                    required
                    error={errors.email?.message}
                    className="[&_label]:text-zinc-200"
                  >
                    <Input
                      id="contact-email"
                      type="email"
                      placeholder="alex@example.com"
                      className="border-zinc-800 bg-zinc-950 text-white placeholder:text-zinc-500"
                      {...register("email")}
                    />
                  </FormField>
                </div>

                <FormField
                  id="contact-message"
                  label="Message"
                  required
                  error={errors.message?.message}
                  className="[&_label]:text-zinc-200"
                >
                  <textarea
                    id="contact-message"
                    rows={4}
                    placeholder="Tell us about your training goals or preferred tour time..."
                    className="flex w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                    {...register("message")}
                  />
                </FormField>

                <Button
                  type="submit"
                  size="lg"
                  className="bg-orange-500 px-7 font-semibold tracking-wide text-zinc-950 uppercase hover:bg-orange-400"
                >
                  Validate &amp; Preview Inquiry
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
