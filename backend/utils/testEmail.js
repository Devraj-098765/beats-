// Test email sending functionality
// Run with: node utils/testEmail.js

import { sendEmail } from './sendEmail.js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: join(__dirname, '..', '.env') });

async function testEmail() {
  const testEmailAddress = process.env.TEST_EMAIL || process.env.SMTP_USER;
  
  if (!testEmailAddress) {
    console.error("Please set TEST_EMAIL in .env file or use SMTP_USER");
    process.exit(1);
  }

  console.log("=".repeat(60));
  console.log("TESTING EMAIL SENDING");
  console.log("=".repeat(60));
  console.log(`Sending test email to: ${testEmailAddress}`);
  console.log(`From: ${process.env.SMTP_FROM || process.env.SMTP_USER}`);
  console.log("=".repeat(60));

  try {
    await sendEmail({
      to: testEmailAddress,
      subject: "Test Email - Beatstars",
      html: `
        <h2>Test Email</h2>
        <p>This is a test email from Beatstars to verify email sending is working correctly.</p>
        <p>If you received this email, your SMTP configuration is correct!</p>
        <p>Time sent: ${new Date().toLocaleString()}</p>
      `
    });
    console.log("\n✓ Test email sent! Please check your inbox (and spam folder).");
  } catch (error) {
    console.error("\n✗ Failed to send test email:", error.message);
    process.exit(1);
  }
}

testEmail();

