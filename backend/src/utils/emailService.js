const nodemailer = require('nodemailer');
const env = require('../config/env');

let devTransporter = null;

function escapeHtml(val) {
  return String(val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

async function getTransporter() {
  if (env.smtp.host && env.smtp.user && env.smtp.pass) {
    return {
      transporter: nodemailer.createTransport({
        host: env.smtp.host,
        port: env.smtp.port,
        secure: env.smtp.secure,
        auth: {
          user: env.smtp.user,
          pass: env.smtp.pass,
        },
      }),
      isTestAccount: false,
    };
  }

  if (!devTransporter) {
    const account = await nodemailer.createTestAccount();
    devTransporter = nodemailer.createTransport({
      host: account.smtp.host,
      port: account.smtp.port,
      secure: account.smtp.secure,
      auth: {
        user: account.user,
        pass: account.pass,
      },
    });
  }

  return { transporter: devTransporter, isTestAccount: true };
}

async function sendRentalConfirmationEmail({ user, order }) {
  const orderId = String(order._id);
  const orderDateText = formatDate(order.orderDate);
  const dueDateText = formatDate(order.dueDate);

  const summaryLines = order.items.map(
    (item, idx) =>
      `${idx + 1}. ${item.title} (${item.format}) x${item.quantity} - $${(
        item.feePerBook * item.quantity
      ).toFixed(2)}`
  );

  const textBody = [
    `Hi ${user.name},`,
    '',
    'Your book rental order is confirmed.',
    '',
    `Order ID: ${orderId}`,
    `Rental Date: ${orderDateText}`,
    `Due Date: ${dueDateText}`,
    '',
    'Books Rented:',
    ...summaryLines,
    '',
    `Total Rental Fee: $${order.totalFee.toFixed(2)}`,
    '',
    'Please return rented copies by the due date.',
    'BookRent Library',
  ].join('\n');

  const rowsHtml = order.items
    .map(
      (item) => `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${escapeHtml(item.title)}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${escapeHtml(item.format)}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.quantity}</td>
          <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right;">$${(
            item.feePerBook * item.quantity
          ).toFixed(2)}</td>
        </tr>`
    )
    .join('');

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #111827;">
      <h2 style="color: #1d4ed8;">Rental Order Confirmation</h2>
      <p>Hi ${escapeHtml(user.name)},</p>
      <p>Thanks for your rental. Here is your order summary:</p>
      <div style="background: #f3f4f6; padding: 12px 16px; border-radius: 6px; margin: 16px 0;">
        <p style="margin: 4px 0;"><strong>Order ID:</strong> ${escapeHtml(orderId)}</p>
        <p style="margin: 4px 0;"><strong>Rental Date:</strong> ${escapeHtml(orderDateText)}</p>
        <p style="margin: 4px 0;"><strong>Due Date:</strong> ${escapeHtml(dueDateText)}</p>
      </div>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
        <thead>
          <tr style="background: #eff6ff; text-align: left;">
            <th style="padding: 8px; border-bottom: 2px solid #bfdbfe;">Title</th>
            <th style="padding: 8px; border-bottom: 2px solid #bfdbfe;">Format</th>
            <th style="padding: 8px; border-bottom: 2px solid #bfdbfe; text-align: center;">Qty</th>
            <th style="padding: 8px; border-bottom: 2px solid #bfdbfe; text-align: right;">Fee</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <p style="font-size: 16px; text-align: right;">
        <strong>Total Fee: $${order.totalFee.toFixed(2)}</strong>
      </p>
      <p style="color: #4b5563; font-size: 13px;">
        Please return copies on or before <strong>${escapeHtml(dueDateText)}</strong>.
      </p>
    </div>
  `;

  try {
    const { transporter, isTestAccount } = await getTransporter();
    const info = await transporter.sendMail({
      from: env.smtp.from,
      to: user.email,
      subject: `Rental Confirmation - Order #${orderId}`,
      text: textBody,
      html: htmlBody,
    });

    const previewUrl = isTestAccount ? nodemailer.getTestMessageUrl(info) : null;
    if (previewUrl) {
      console.log(`Email preview URL (Order ${orderId}): ${previewUrl}`);
    }

    return {
      sent: true,
      messageId: info.messageId,
      previewUrl: previewUrl || null,
      mode: isTestAccount ? 'ethereal-test' : 'smtp',
    };
  } catch (err) {
    console.error('Email send error:', err.message);
    return {
      sent: false,
      previewUrl: null,
      error: err.message,
      mode: 'unavailable',
    };
  }
}

module.exports = { sendRentalConfirmationEmail };
