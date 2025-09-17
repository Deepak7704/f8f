import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY!);

export async function sendEmail(
  to: string,
  subject: string,
  html: string,
): Promise<boolean> {
  try {
    await resend.emails.send({
      from: "F8F <onboarding@resend.dev>",
      to,
      subject,
      html,
    });
  } catch (error) {
    console.log("Error sending email:", error);
    return false;
  }

  return true;
}
