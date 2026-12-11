const nodeMailer = require('nodemailer');

const sendEmail = async (to, subject, text) => {
    const user = process.env.EMAIL_USER;
    const pass = process.env.EMAIL_PASS;

    if (!user || !pass || user.includes('your_') || pass.includes('your_')) {
        return;
    }

    try {
        const transporter = nodeMailer.createTransport({
            service: 'Gmail',
            auth: { user, pass },
            connectionTimeout: 5000,
            greetingTimeout: 5000,
            socketTimeout: 5000,
        });

        await transporter.sendMail({
            from: user,
            to,
            subject,
            text,
        });
    } catch (error) {
        console.error('Error sending email:', error.message);
    }
};

module.exports = sendEmail;
