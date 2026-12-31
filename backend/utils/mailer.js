const nodemailer = require('nodemailer');

const FRONTEND_URL = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/+$/, '');
const MAIL_FROM = process.env.MAIL_FROM || 'no-reply@quanlychungcu.com';
const MAIL_FROM_NAME = process.env.MAIL_FROM_NAME || 'Apartment Management';

const transporter = process.env.MAIL_HOST
    ? nodemailer.createTransport({
          host: process.env.MAIL_HOST,
          port: process.env.MAIL_PORT,
          auth: {
              user: process.env.MAIL_USER,
              pass: process.env.MAIL_PASS,
          },
      })
    : null;

const sendMail = async ({ to, subject, html }) => {
    // 1. Prefer Brevo HTTP API when configured (works reliably on Render Free without SMTP port blocks)
    if (process.env.BREVO_API_KEY) {
        const response = await fetch('https://api.brevo.com/v3/smtp/email', {
            method: 'POST',
            headers: {
                'accept': 'application/json',
                'content-type': 'application/json',
                'api-key': process.env.BREVO_API_KEY,
            },
            body: JSON.stringify({
                sender: { name: MAIL_FROM_NAME, email: MAIL_FROM },
                to: [{ email: to }],
                subject,
                htmlContent: html,
            }),
        });

        if (!response.ok) {
            const errText = await response.text();
            throw new Error(`Brevo API error (${response.status}): ${errText}`);
        }
        return;
    }

    // 2. Fallback to Nodemailer SMTP (e.g. Mailtrap for local dev)
    if (!transporter) {
        throw new Error('No email provider configured. Set BREVO_API_KEY + MAIL_FROM or MAIL_HOST.');
    }

    await transporter.sendMail({
        from: `"${MAIL_FROM_NAME}" <${MAIL_FROM}>`,
        to,
        subject,
        html,
    });
};

const sendVerificationEmail = async (email, token) => {
    const verificationLink = `${FRONTEND_URL}/verify-email/${token}`;

    try {
        await sendMail({
            to: email,
            subject: 'Verify your account',
            html: `
                <p>Hello,</p>
                <p>Thank you for registering. Please click the link below to activate your account:</p>
                <a href="${verificationLink}" target="_blank" style="padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px;">Activate Account</a>
                <p>If you did not request this, please ignore this email.</p>
            `,
        });
        console.log('Verification email sent to:', email);
    } catch (error) {
        console.warn(`[Mailer Warning] Could not send verification email to ${email}:`, error.message);
    }
};

const sendPasswordResetEmail = async (email, token) => {
    const resetLink = `${FRONTEND_URL}/reset-password/${token}`;

    try {
        await sendMail({
            to: email,
            subject: 'Password Reset Request',
            html: `
                <p>Hello,</p>
                <p>You have requested to reset your password. Please click the link below to continue. This link will expire in 1 hour.</p>
                <a href="${resetLink}" target="_blank" style="padding: 10px 20px; background-color: #dc3545; color: white; text-decoration: none; border-radius: 5px;">Reset Password</a>
                <p>If you did not request this, please ignore this email.</p>
            `,
        });
        console.log('Password reset email sent to:', email);
    } catch (error) {
        console.error('Error sending password reset email:', error);
        throw new Error('Could not send password reset email.');
    }
};

const sendNewBillEmail = async (email, fullName, billDetails) => {
    const { billId, monthYear, totalAmount, dueDate } = billDetails;
    const formattedAmount = totalAmount.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' });
    const paymentLink = `${FRONTEND_URL}/bill`;

    try {
        await sendMail({
            to: email,
            subject: `Bill Notification for ${monthYear} - Invoice #${billId}`,
            html: `
                <p>Hello ${fullName},</p>
                <p>The management board would like to inform you that your service bill for <b>${monthYear}</b> has been issued.</p>
                
                <div style="padding: 15px; background-color: #f4f4f4; border-radius: 5px;">
                    <p><b>Invoice ID:</b> #${billId}</p>
                    <p><b>Total Amount:</b> <span style="color: #dc3545; font-weight: bold;">${formattedAmount}</span></p>
                    <p><b>Due Date:</b> ${dueDate}</p>
                </div>
                
                <p>Please visit the resident portal to view details and pay before the due date.</p>
                
                <a href="${paymentLink}" target="_blank" style="display: inline-block; padding: 12px 25px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px; margin-top: 10px;">
                    View and Pay Bill
                </a>
                
                <p style="margin-top: 20px; font-size: 0.9em; color: #777;">
                    Thank you.<br>
                    PTIT Apartment Management Board
                </p>
            `,
        });
        console.log(`Bill notification email #${billId} sent to:`, email);
    } catch (error) {
        console.error(`Error sending bill email #${billId} to ${email}:`, error);
        throw new Error('Could not send bill notification email.');
    }
};

module.exports = { sendVerificationEmail, sendPasswordResetEmail, sendNewBillEmail };
