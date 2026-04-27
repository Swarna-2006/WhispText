
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ReminderRequest {
  email: string;
  capsule_title: string;
  unlock_date: string;
  capsule_id: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email, capsule_title, unlock_date, capsule_id }: ReminderRequest = await req.json();

    const unlockDate = new Date(unlock_date);
    const formattedDate = unlockDate.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const emailResponse = await resend.emails.send({
      from: "Time Capsule <noreply@timecapsule.app>",
      to: [email],
      subject: "⏰ Your Time Capsule is Ready to Unlock Tomorrow!",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: linear-gradient(135deg, #1e3a8a 0%, #7c3aed 50%, #ec4899 100%); padding: 20px; border-radius: 15px;">
          <div style="background: rgba(255,255,255,0.1); padding: 30px; border-radius: 10px; text-align: center;">
            <h1 style="color: #67e8f9; font-size: 28px; margin-bottom: 20px;">
              🕰️ Time Travel Alert! 🕰️
            </h1>
            
            <div style="background: rgba(0,0,0,0.3); padding: 20px; border-radius: 10px; margin: 20px 0;">
              <h2 style="color: #a5f3fc; font-size: 22px; margin-bottom: 15px;">
                "${capsule_title}"
              </h2>
              <p style="color: #dbeafe; font-size: 18px; line-height: 1.6;">
                Your time capsule from the past is ready to unlock <strong style="color: #67e8f9;">tomorrow</strong>!
              </p>
              <p style="color: #bfdbfe; font-size: 16px; margin-top: 15px;">
                <strong>Unlock Date:</strong> ${formattedDate}
              </p>
            </div>

            <div style="background: rgba(103, 232, 249, 0.1); padding: 15px; border-radius: 8px; margin: 20px 0;">
              <p style="color: #a5f3fc; font-size: 14px; margin: 5px 0;">
                <strong>Your Capsule ID:</strong>
              </p>
              <code style="background: rgba(0,0,0,0.5); color: #fde047; padding: 8px 15px; border-radius: 5px; font-size: 16px; font-weight: bold; letter-spacing: 1px;">
                ${capsule_id}
              </code>
            </div>

            <p style="color: #dbeafe; font-size: 16px; margin: 25px 0;">
              Tomorrow, visit our Time Capsule portal and enter your Capsule ID to unlock your message from the past!
            </p>

            <div style="margin: 30px 0;">
              <a href="https://timecapsule.app" style="background: linear-gradient(45deg, #67e8f9, #a855f7); color: #1f2937; padding: 15px 30px; border-radius: 25px; text-decoration: none; font-weight: bold; font-size: 16px; display: inline-block; box-shadow: 0 4px 15px rgba(103, 232, 249, 0.3);">
                🚀 Open Time Capsule
              </a>
            </div>

            <p style="color: #9ca3af; font-size: 12px; margin-top: 30px; padding-top: 20px; border-top: 1px solid rgba(255,255,255,0.1);">
              This is an automated reminder from your Time Capsule journey. Safe travels through time! ⚡
            </p>
          </div>
        </div>
      `,
    });

    console.log("Reminder email sent successfully:", emailResponse);

    return new Response(JSON.stringify(emailResponse), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        ...corsHeaders,
      },
    });
  } catch (error: any) {
    console.error("Error in send-reminder-email function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
