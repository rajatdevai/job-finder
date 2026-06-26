/**
 * JJ Mail Smoke Test
 * ------------------
 * Tests SMTP connection + sends 1 email to yourself.
 * Run: node smoke_test_mail.js
 *
 * Fill in YOUR credentials below before running.
 */

import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

// ─── CONFIG ────────────────────────────────────────────────────
const GMAIL_USER     = process.env.GMAIL_USER         || '';   // e.g. rajat@gmail.com
const GMAIL_PASS     = process.env.GMAIL_APP_PASSWORD  || '';   // Gmail App Password (16 chars)
const SEND_TO        = GMAIL_USER;                              // send to yourself for the smoke test
// ───────────────────────────────────────────────────────────────

async function smokeTest() {
  console.log('\n🚀 JJ Mail Smoke Test Starting...\n');

  // 1. Validate credentials exist
  if (!GMAIL_USER || !GMAIL_PASS) {
    console.error('❌ FAIL — Credentials missing!');
    console.error('   Set GMAIL_USER and GMAIL_APP_PASSWORD in backend/.env');
    console.error('   Get an App Password at: https://myaccount.google.com/apppasswords\n');
    process.exit(1);
  }

  console.log(`📧 Gmail User : ${GMAIL_USER}`);
  console.log(`🔑 App Pass   : ${'*'.repeat(GMAIL_PASS.length)} (${GMAIL_PASS.length} chars)`);
  console.log(`📬 Sending to : ${SEND_TO}\n`);

  // 2. Create transporter
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: GMAIL_USER, pass: GMAIL_PASS },
    tls: { rejectUnauthorized: false }
  });

  // 3. Verify SMTP connection
  console.log('🔌 Step 1: Verifying SMTP connection...');
  try {
    await transporter.verify();
    console.log('   ✅ SMTP connection OK\n');
  } catch (err) {
    console.error('   ❌ SMTP connection FAILED');
    console.error(`   Error: ${err.message}`);
    diagnose(err);
    process.exit(1);
  }

  // 4. Send test email
  console.log('📤 Step 2: Sending test email...');
  try {
    const info = await transporter.sendMail({
      from: `"JJ Smoke Test" <${GMAIL_USER}>`,
      to: SEND_TO,
      subject: '✅ JJ Mail Smoke Test — Working!',
      text: [
        'This is an automated smoke test from Job Jarvis.',
        '',
        'If you received this, your Gmail SMTP setup is working correctly.',
        '',
        `Sent at: ${new Date().toLocaleString()}`,
        'From: job-jarvis/backend/smoke_test_mail.js'
      ].join('\n')
    });

    console.log(`   ✅ Email sent!`);
    console.log(`   Message ID : ${info.messageId}`);
    console.log(`   Response   : ${info.response}`);
    console.log('\n🎉 Smoke Test PASSED — Mailing service is working!\n');
  } catch (err) {
    console.error('   ❌ Send FAILED');
    console.error(`   Error: ${err.message}`);
    diagnose(err);
    process.exit(1);
  }
}

function diagnose(err) {
  const code = err.responseCode || err.code;
  console.error('\n🔍 Diagnosis:');
  if (err.message?.includes('Daily user sending limit')) {
    console.error('   → Gmail daily send limit hit (500/day for free). Wait 24h or use a different account.');
  } else if (code === 535 || err.message?.includes('Username and Password not accepted')) {
    console.error('   → Wrong credentials. Make sure you are using a Gmail App Password, not your regular password.');
    console.error('   → 2FA must be ON: https://myaccount.google.com/security');
    console.error('   → Generate App Password: https://myaccount.google.com/apppasswords');
  } else if (err.message?.includes('Missing credentials')) {
    console.error('   → GMAIL_USER or GMAIL_APP_PASSWORD is empty in .env');
  } else if (code === 'ECONNREFUSED' || code === 'ETIMEDOUT') {
    console.error('   → Network issue. Check your internet connection.');
  } else {
    console.error(`   → Code: ${code || 'unknown'}`);
  }
  console.error('');
}

smokeTest();
