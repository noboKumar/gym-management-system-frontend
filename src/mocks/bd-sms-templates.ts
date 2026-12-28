export interface SmsTemplateItem {
  id: string;
  key: "expiry" | "payment_reminder" | "payment_confirmation";
  titleEn: string;
  titleBn: string;
  templateBn: string;
  templateEn: string;
}

export const MOCK_SMS_TEMPLATES: SmsTemplateItem[] = [
  {
    id: "sms_expiry",
    key: "expiry",
    titleEn: "Membership Expiry Notice",
    titleBn: "মেয়াদ শেষের সতর্কবার্তা",
    templateBn:
      "প্রিয় {member_name}, আপনার জিম মেম্বারশিপের মেয়াদ {expiry_date} তারিখে শেষ হবে। মেম্বারশিপ নবায়ন করতে যোগাযোগ করুন।",
    templateEn:
      "Dear {member_name}, your gym membership expires on {expiry_date}. Please contact reception to renew.",
  },
  {
    id: "sms_due",
    key: "payment_reminder",
    titleEn: "Outstanding Due Reminder",
    titleBn: "বকেয়া পরিশোধের রিমাইন্ডার",
    templateBn:
      "প্রিয় {member_name}, আপনার জিমের বকেয়া পরিমাণ ৳{amount}। অনুগ্রহ করে নির্ধারিত সময়ের মধ্যে পরিশোধ করুন।",
    templateEn:
      "Dear {member_name}, your outstanding gym due is ৳{amount}. Please clear it at your earliest convenience.",
  },
  {
    id: "sms_confirm",
    key: "payment_confirmation",
    titleEn: "Payment Confirmation",
    titleBn: "পেমেন্ট নিশ্চিতকরণ",
    templateBn:
      "প্রিয় {member_name}, আপনার ৳{amount} পেমেন্ট সফলভাবে গ্রহণ করা হয়েছে। ধন্যবাদ।",
    templateEn:
      "Dear {member_name}, your payment of ৳{amount} has been received successfully. Thank you!",
  },
];
