import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587', 10),
  secure: process.env.SMTP_PORT === '465',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const appUrl = (
  process.env.NEXT_PUBLIC_APP_URL || 'https://bro-app-seven.vercel.app'
).replace(/\/$/, '');

const logoUrl = `${appUrl}/logo/logo_black_small.png`;

function wrapEmailLayout(title: string, bodyHtml: string) {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>${title}</title>
    </head>
    <body style="margin:0;padding:32px 16px;background-color:#faf8f4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111215;">
      <div style="max-width:520px;margin:0 auto;background-color:#ffffff;border:1px solid #e5dfd3;border-radius:24px;padding:36px 28px;text-align:center;">
        <div style="margin-bottom:24px;">
          <img src="${logoUrl}" alt="Bro" style="height:38px;width:auto;" />
        </div>
        ${bodyHtml}
        <div style="margin-top:32px;padding-top:20px;border-top:1px solid #e5dfd3;font-size:12px;color:#848994;line-height:1.5;">
          <p style="margin:0;">Bro · One word, infinite connections.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

export async function sendVerificationEmail(email: string, code: string) {
  const verifyLink = `${appUrl}/verify-email?email=${encodeURIComponent(email)}`;

  const html = wrapEmailLayout(
    'Verify your Bro account',
    `
      <h1 style="margin:0 0 10px;font-size:24px;font-weight:700;color:#111215;">Verify your email</h1>
      <p style="margin:0 0 24px;font-size:15px;color:#525660;line-height:1.5;">
        Welcome to Bro! Enter this 6-digit code to finish creating your account.
      </p>
      <div style="background-color:#fff5cc;border:1px solid #f5b800;border-radius:16px;padding:22px 16px;margin:0 0 20px;">
        <div style="font-size:38px;font-weight:800;letter-spacing:10px;color:#111215;font-family:'Courier New',monospace;">
          ${code}
        </div>
      </div>
      <p style="margin:0 0 24px;font-size:13px;color:#848994;">
        This code expires in 10 minutes.
      </p>
      <a href="${verifyLink}" style="display:inline-block;background-color:#111215;color:#ffffff;padding:13px 28px;border-radius:14px;text-decoration:none;font-weight:600;font-size:14px;">
        Verify on Bro
      </a>
    `
  );

  try {
    const result = await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: email,
      subject: 'Your Bro verification code',
      html,
    });
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Error sending verification email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function sendFriendRequestEmail(
  recipientEmail: string,
  recipientUsername: string,
  senderUsername: string,
  senderDisplayName?: string
) {
  const displayName = senderDisplayName || senderUsername;

  const html = wrapEmailLayout(
    'New friend request on Bro',
    `
      <h1 style="margin:0 0 10px;font-size:24px;font-weight:700;color:#111215;">New friend request</h1>
      <p style="margin:0 0 24px;font-size:15px;color:#525660;line-height:1.5;">
        Hey <strong style="color:#111215;">@${recipientUsername}</strong>, someone wants to Bro you.
      </p>
      <div style="background-color:#faf8f4;border:1px solid #e5dfd3;border-radius:16px;padding:22px 16px;margin:0 0 24px;">
        <div style="font-size:22px;font-weight:700;color:#111215;margin-bottom:4px;">${displayName}</div>
        <div style="font-size:14px;color:#525660;">@${senderUsername} wants to be friends on Bro</div>
      </div>
      <a href="${appUrl}/protected" style="display:inline-block;background-color:#f5b800;color:#111215;padding:13px 28px;border-radius:14px;text-decoration:none;font-weight:700;font-size:14px;">
        View request
      </a>
    `
  );

  try {
    const result = await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: recipientEmail,
      subject: `${displayName} sent you a friend request on Bro`,
      html,
    });
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Error sending friend request email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}
