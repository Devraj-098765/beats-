import nodemailer from "nodemailer";

export async function sendEmail({ to, subject, html }) {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER || process.env.ID; // fallback to ID
  const pass = process.env.SMTP_PASS || process.env.PASS; // fallback to PASS
  const from = process.env.SMTP_FROM || process.env.FROM || `"Beatstars" <no-reply@beatstars.local>`;

  // Remove spaces from app password (Gmail app passwords may have spaces)
  const cleanPass = pass ? pass.replace(/\s/g, '') : '';

  // Validate that we have actual credentials (not empty strings)
  const hasValidAuth = user && cleanPass && user.trim() !== "" && cleanPass.trim() !== "";

  if (!hasValidAuth) {
    // In development, log the email instead of sending it
    console.log("=".repeat(60));
    console.log("EMAIL NOT SENT (No SMTP credentials configured)");
    console.log("To:", to);
    console.log("Subject:", subject);
    console.log("Body:", html);
    console.log("SMTP_USER:", user ? "✓ Set" : "✗ Missing");
    console.log("SMTP_PASS:", pass ? "✓ Set" : "✗ Missing");
    console.log("=".repeat(60));
    return; // Don't throw error, just log in development
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: false, // true for 465, false for other ports
    auth: {
      user: user.trim(),
      pass: cleanPass
    },
    tls: {
      // Do not fail on invalid certs
      rejectUnauthorized: false
    }
  });

  try {
    // Verify connection configuration
    console.log(`Verifying SMTP connection...`);
    await transporter.verify();
    console.log("✓ SMTP server is ready to send emails");

    console.log(`Attempting to send email...`);
    console.log(`From: ${from}`);
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);

    const info = await transporter.sendMail({
      from: from,
      to: to,
      subject: subject,
      html: html,
      // Add text version for better deliverability
      text: html.replace(/<[^>]*>/g, ''), // Strip HTML tags for text version
    });

    console.log("=".repeat(60));
    console.log("✓ EMAIL SENT SUCCESSFULLY");
    console.log(`To: ${to}`);
    console.log(`Message ID: ${info.messageId}`);
    console.log(`Response: ${info.response}`);
    console.log("=".repeat(60));

    // Additional check: if response contains "250" or "OK", email was accepted
    if (info.response && (info.response.includes('250') || info.response.toLowerCase().includes('ok'))) {
      console.log("✓ Email was accepted by the mail server");
    } else {
      console.warn("⚠ Warning: Email response may indicate an issue:", info.response);
    }

    return info;
  } catch (error) {
    console.error("=".repeat(60));
    console.error("✗ ERROR SENDING EMAIL");
    console.error("Error message:", error.message);
    
    // Provide helpful error messages based on common Gmail issues
    if (error.code === 'EAUTH') {
      console.error("\n⚠ Authentication failed. Please check:");
      console.error("  - Your app password is correct");
      console.error("  - 2-Factor Authentication is enabled");
      console.error("  - You're using an App Password (not your regular Gmail password)");
    } else if (error.code === 'ECONNECTION') {
      console.error("\n⚠ Connection failed. Please check:");
      console.error("  - Your internet connection");
      console.error("  - Gmail SMTP is accessible (smtp.gmail.com:587)");
      console.error("  - Firewall is not blocking the connection");
    } else if (error.message && error.message.includes('Invalid login')) {
      console.error("\n⚠ Invalid login credentials. Please:");
      console.error("  - Regenerate your app password at: https://myaccount.google.com/apppasswords");
      console.error("  - Ensure 2FA is enabled");
    }
    
    console.error("Full error:", error);
    console.error("=".repeat(60));
    throw error;
  }
}


