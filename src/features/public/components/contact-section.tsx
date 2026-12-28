"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Clock, Mail, MapPin, Phone } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { siteConfig } from "@/config/site";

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
      className="border-t border-zinc-800 bg-zinc-900/50 py-20 text-white sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
          <div className="space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-widest text-orange-400 uppercase">
                Contact & Location
              </p>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Visit Iron House Fitness.
              </h2>
              <p className="text-sm text-zinc-400 sm:text-base">
                Schedule a facility walkthrough or ask about coaching and
                corporate memberships.
              </p>
            </div>

            <dl className="space-y-4 border-t border-zinc-800 pt-6 text-sm">
              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-orange-400"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-medium text-white">Address</dt>
                  <dd className="text-xs text-zinc-400">
                    {siteConfig.contact.address}, {siteConfig.contact.cityStateZip}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone
                  className="mt-0.5 h-4 w-4 shrink-0 text-orange-400"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-medium text-white">Phone</dt>
                  <dd className="text-xs text-zinc-400">
                    {siteConfig.contact.phone}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail
                  className="mt-0.5 h-4 w-4 shrink-0 text-orange-400"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-medium text-white">Email</dt>
                  <dd className="text-xs text-zinc-400">
                    {siteConfig.contact.email}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-orange-400"
                  aria-hidden="true"
                />
                <div>
                  <dt className="font-medium text-white">Opening Hours</dt>
                  <dd className="space-y-0.5 text-xs text-zinc-400">
                    <p>Mon – Fri: {siteConfig.contact.hours.weekdays}</p>
                    <p>Saturday: {siteConfig.contact.hours.saturday}</p>
                    <p>Sunday: {siteConfig.contact.hours.sunday}</p>
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          <div className="rounded-lg border border-zinc-800 bg-zinc-950 p-6 sm:p-8">
            <h3 className="text-lg font-semibold text-white">Send a Message</h3>
            <p className="mt-1 text-xs text-zinc-400">
              Frontend validation preview — backend inquiry submission will be
              connected to the Express API.
            </p>

            {submitted ? (
              <div
                role="status"
                className="mt-6 flex items-start gap-3 rounded-md border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-300"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-medium">Form validated (Demo Preview)</p>
                  <p className="mt-1 text-emerald-300/80">
                    No message was transmitted because backend API integration is
                    not yet connected.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-2 font-medium underline"
                  >
                    Reset form
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="mt-6 space-y-4"
              >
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
                    className="border-zinc-800 bg-zinc-900 text-white placeholder:text-zinc-500"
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
                    className="border-zinc-800 bg-zinc-900 text-white placeholder:text-zinc-500"
                    {...register("email")}
                  />
                </FormField>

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
                    className="flex w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500"
                    {...register("message")}
                  />
                </FormField>

                <Button
                  type="submit"
                  className="w-full bg-orange-500 font-semibold text-zinc-950 hover:bg-orange-400"
                >
                  Validate & Preview Inquiry
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
