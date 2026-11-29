import nodemailer from 'nodemailer';
import 'dotenv/config';

export const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

export async function deliverEmail(to: string, subject: string, html: string) {
    const { rejected } = await transporter.sendMail({
        from: `PostVault <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html,
    });

    if (rejected.length > 0) {
        console.error("Rejected recipients:", rejected);
        throw new Error("Failed to send email");
    }
}
