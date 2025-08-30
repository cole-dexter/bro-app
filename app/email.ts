import nodemailer from 'nodemailer';

// Create a transporter using environment variables
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export async function sendVerificationEmail(email: string, code: string) {
  const mailOptions = {
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: email,
    subject: 'Verify your Bro account - Enter this code',
    html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Verify Your Bro Account</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .email-card {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            border-radius: 20px;
            padding: 40px;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
            text-align: center;
          }
          .logo {
            text-align: center;
            margin-bottom: 30px;
          }
          .logo img {
            height: 40px;
            width: auto;
          }
          .title {
            font-size: 24px;
            font-weight: 600;
            color: #333;
            margin-bottom: 20px;
          }
          .subtitle {
            font-size: 16px;
            color: #666;
            margin-bottom: 30px;
            line-height: 1.5;
          }
          .code-container {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 30px;
            border-radius: 15px;
            margin: 30px 0;
            box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
          }
          .verification-code {
            font-size: 48px;
            font-weight: bold;
            color: white;
            letter-spacing: 8px;
            margin: 0;
            font-family: 'Courier New', monospace;
          }
          .expiry {
            font-size: 14px;
            color: #888;
            margin-top: 20px;
          }
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #eee;
            font-size: 12px;
            color: #999;
          }
          .button {
            display: inline-block;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 15px 30px;
            border-radius: 25px;
            text-decoration: none;
            font-weight: 600;
            margin-top: 20px;
            box-shadow: 0 5px 15px rgba(102, 126, 234, 0.3);
            transition: transform 0.2s;
          }
          .button:hover {
            transform: translateY(-2px);
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="email-card">
            <div class="logo">
              <img src="https://bro-app-seven.vercel.app/logo.png" alt="Bro Logo" />
            </div>
            <h1 class="title">Verify Your Account</h1>
            <p class="subtitle">
              Welcome to Bro! We're excited to have you join our community. 
              Use the verification code below to complete your registration.
            </p>
            
            <div class="code-container">
              <div class="verification-code">${code}</div>
            </div>
            
            <p class="expiry">⏰ This code expires in 10 minutes</p>
            
            <a href="https://bro-app-seven.vercel.app/verify-email" class="button">
              Enter Code on Website
            </a>
            
            <div class="footer">
              <p>If you didn't create a Bro account, you can safely ignore this email.</p>
              <p>This is an automated message from the Bro platform.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    console.log('Attempting to send email to:', email);
    console.log('SMTP Config:', {
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      user: process.env.SMTP_USER ? '***' : 'NOT SET',
      pass: process.env.SMTP_PASS ? '***' : 'NOT SET',
      from: process.env.SMTP_FROM || process.env.SMTP_USER
    });
    
    const result = await transporter.sendMail(mailOptions);
    console.log('Email sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Error sending email:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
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
  
  const mailOptions = {
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: recipientEmail,
    subject: `${displayName} sent you a friend request on Bro`,
    html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Friend Request on Bro</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 0;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
          }
          .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .email-card {
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            border-radius: 20px;
            padding: 40px;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
            text-align: center;
          }
          .logo {
            text-align: center;
            margin-bottom: 30px;
          }
          .logo img {
            height: 40px;
            width: auto;
          }
          .title {
            font-size: 24px;
            font-weight: 600;
            color: #333;
            margin-bottom: 20px;
          }
          .subtitle {
            font-size: 16px;
            color: #666;
            margin-bottom: 30px;
            line-height: 1.5;
          }
          .request-container {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 30px;
            border-radius: 15px;
            margin: 30px 0;
            box-shadow: 0 10px 30px rgba(102, 126, 234, 0.3);
            color: white;
          }
          .sender-name {
            font-size: 28px;
            font-weight: bold;
            margin: 0 0 15px 0;
          }
          .request-message {
            font-size: 18px;
            margin: 0;
            opacity: 0.95;
          }
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #eee;
            font-size: 12px;
            color: #999;
          }
          .button {
            display: inline-block;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 15px 30px;
            border-radius: 25px;
            text-decoration: none;
            font-weight: 600;
            margin-top: 20px;
            box-shadow: 0 5px 15px rgba(102, 126, 234, 0.3);
            transition: transform 0.2s;
          }
          .button:hover {
            transform: translateY(-2px);
          }
          .username {
            font-weight: 600;
            color: #667eea;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="email-card">
            <div class="logo">
              <img src="https://bro-app-seven.vercel.app/logo.png" alt="Bro Logo" />
            </div>
            <h1 class="title">New Friend Request</h1>
            <p class="subtitle">
              Hey <span class="username">@${recipientUsername}</span>! You have a new friend request waiting for you.
            </p>
            
            <div class="request-container">
              <div class="sender-name">${displayName}</div>
              <p class="request-message">wants to be your friend on Bro!</p>
            </div>
            
            <p class="subtitle">
              Click the button below to go to your dashboard and respond to this request.
            </p>
            
            <a href="https://bro-app-seven.vercel.app/protected" class="button">
              Go to Dashboard
            </a>
            
            <div class="footer">
              <p>This is an automated notification from the Bro platform.</p>
              <p>You can manage your friend requests in your dashboard.</p>
            </div>
          </div>
        </div>
      </body>
      </html>
    `,
  };

  try {
    console.log('Attempting to send friend request email to:', recipientEmail);
    console.log('From user:', senderUsername, 'To user:', recipientUsername);
    
    const result = await transporter.sendMail(mailOptions);
    console.log('Friend request email sent successfully:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Error sending friend request email:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
  }
}
