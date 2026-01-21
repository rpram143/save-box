import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import Razorpay from 'razorpay';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Razorpay config
const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || 'dummy_id',
    key_secret: process.env.RAZORPAY_KEY_SECRET || 'dummy_secret',
});

// NodeMailer transporter
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_PORT === '465',
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

// Simple in-memory OTP store (for production, use Redis or a database)
const otpStore = new Map();

// Routes
app.get('/', (req, res) => {
    res.send('SaveBox Auth & Payment Server Running');
});

// Create Razorpay Order
app.post('/api/create-order', async (req, res) => {
    const { amount, currency = 'INR', receipt } = req.body;

    if (!amount) {
        return res.status(400).json({ success: false, message: 'Amount is required' });
    }

    try {
        const options = {
            amount: amount * 100, // Razorpay takes amount in paise
            currency,
            receipt: receipt || `receipt_${Date.now()}`,
        };

        const order = await razorpay.orders.create(options);
        console.log(`✅ Razorpay order created: ${order.id} for ₹${amount}`);
        res.json({ success: true, order });
    } catch (error) {
        console.error("❌ Error creating Razorpay order:", error);
        res.status(500).json({ success: false, message: error.message || "Razorpay Error" });
    }
});

// Send OTP via Email or Phone
app.post('/api/send-otp', async (req, res) => {
    const { email, phoneNumber } = req.body;
    const target = email || phoneNumber;

    console.log(`📩 OTP Request received for: ${target}`);
    console.log(`📦 Request body:`, req.body);

    if (!target) {
        return res.status(400).json({ success: false, message: 'Email or Phone Number required' });
    }

    try {
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Store OTP with expiry (10 minutes)
        otpStore.set(target, {
            otp,
            expires: Date.now() + 10 * 60 * 1000
        });

        // Fallback for development if SMTP is not configured
        if (!process.env.SMTP_USER || process.env.SMTP_USER.includes('your-email')) {
            console.log(`\n**********************************************`);
            console.log(`⚡  DEV MODE: No SMTP configured.`);
            console.log(`🔑  OTP for ${target} is: ${otp}`);
            console.log(`**********************************************\n`);

            return res.json({
                success: true,
                message: `DEV MODE: OTP logged to server terminal for ${target}`,
                dev_otp: otp
            });
        }

        const mailOptions = {
            from: process.env.EMAIL_FROM,
            to: email, // Note: This still only works if 'email' was provided
            subject: 'Your SaveBox Verification Code',
            text: `Your verification code for SaveBox is: ${otp}. This code will expire in 10 minutes.`,
            html: `
                <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
                    <h2 style="color: #10b981;">SaveBox Verification</h2>
                    <p>Your verification code is:</p>
                    <h1 style="letter-spacing: 5px; color: #111827;">${otp}</h1>
                    <p style="color: #6b7280; font-size: 14px;">This code will expire in 10 minutes.</p>
                </div>
            `
        };

        await transporter.sendMail(mailOptions);
        console.log(`✅ OTP sent to ${email}`);
        res.json({ success: true, message: 'OTP sent successfully' });
    } catch (error) {
        console.error("❌ Error sending OTP email:", error);
        res.status(500).json({ success: false, message: 'Failed to send OTP email' });
    }
});

// Verify OTP
app.post('/api/verify-otp', async (req, res) => {
    const { email, phoneNumber, code } = req.body;
    const target = email || phoneNumber;

    if (!target || !code) {
        return res.status(400).json({ success: false, message: 'Email/Phone and code required' });
    }

    const storedData = otpStore.get(target);

    if (!storedData) {
        return res.status(400).json({ success: false, message: 'OTP not found or expired' });
    }

    if (Date.now() > storedData.expires) {
        otpStore.delete(target);
        return res.status(400).json({ success: false, message: 'OTP expired' });
    }

    if (storedData.otp === code) {
        otpStore.delete(target); // One-time use
        console.log(`✅ ${email ? 'Email' : 'Phone'} verified for ${target}`);
        res.json({ success: true, status: 'approved' });
    } else {
        console.warn(`❌ Invalid OTP attempt for ${target}`);
        res.status(400).json({ success: false, message: 'Invalid OTP' });
    }
});

app.listen(port, async () => {
    console.log(`✅ SaveBox Server listening at http://localhost:${port}`);

    // Verify SMTP connection on startup if credentials are set
    if (process.env.SMTP_USER && !process.env.SMTP_USER.includes('your-email')) {
        try {
            await transporter.verify();
            console.log('✅ Real Email Mode: SMTP Connection Verified');
        } catch (error) {
            console.error('❌ Real Email Mode: SMTP Connection Failed:', error.message);
            console.log('⚠️  Falling back to Dev Mode (Logging to console)');
        }
    } else {
        console.log('ℹ️  Running in Dev Mode: All OTPs will be logged to this terminal.');
    }
});
