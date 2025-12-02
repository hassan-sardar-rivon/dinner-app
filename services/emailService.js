const nodemailer = require('nodemailer');

// Email configuration
const EMAIL_USER = process.env.EMAIL_USER || 'your-email@gmail.com';
const EMAIL_PASS = process.env.EMAIL_PASS || 'your-app-password';
const EMAIL_FROM = process.env.EMAIL_FROM || 'University Dinner System <noreply@university.com>';

// Create transporter with error handling
let transporter = null;
try {
    transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: EMAIL_USER,
            pass: EMAIL_PASS,
        },
    });

    // Verify configuration
    transporter.verify((error, success) => {
        if (error) {
            console.error('❌ Email configuration error:', error.message);
            console.log('Please update EMAIL_USER and EMAIL_PASS in .env file');
        } else {
            console.log('✅ Email server is ready to send messages');
        }
    });
} catch (error) {
    console.error('❌ Failed to create email transporter:', error);
}

/**
 * Send student card via email with student details
 * @param {Object} student - Student object with all details
 * @param {string} qrCodeDataURL - Base64 encoded QR code image (data URL)
 * @returns {Promise<void>}
 */
const sendStudentCard = async (student, qrCodeDataURL) => {
    try {
        if (!transporter) throw new Error('Email transporter not configured');
        if (!student || !student.email) throw new Error('Invalid student data');

        // Debug: Log QR code data
        console.log('📧 Sending email to:', student.email);
        console.log('📱 QR Code Data URL present:', !!qrCodeDataURL);
        if (qrCodeDataURL) {
            console.log('📱 QR Code Data URL length:', qrCodeDataURL.length);
            console.log('📱 QR Code Data URL preview:', qrCodeDataURL.substring(0, 50) + '...');
        }

        // destructure for cleaner code
        const { name, rollNo, department, semester, section, phoneNumber, paymentStatus, verificationToken } = student;
        const isPaid = paymentStatus === 'paid';

        // Get department logo (no student image needed)
        const { getDepartmentLogoPath } = require('../utils/departmentLogos');
        const departmentLogoPath = getDepartmentLogoPath(department);
        // For email, we'll use a placeholder or department abbreviation
        const departmentLogoUrl = departmentLogoPath.startsWith('http') 
            ? departmentLogoPath 
            : null; // If it's a local path, we'll use text fallback in email

        // UI Constants
        const colors = {
            primary: '#1e3a8a', // Royal Blue
            accent: '#f59e0b',  // Amber/Gold
            bg: '#f3f4f6',
            text: '#1f2937',
            success: '#059669',
            warning: '#b45309'
        };

        // Convert QR code data URL to buffer for email attachment
        let qrCodeAttachment = null;
        let qrCodeCid = null;
        if (qrCodeDataURL) {
            try {
                // Extract base64 data from data URL
                const base64Data = qrCodeDataURL.replace(/^data:image\/\w+;base64,/, '');
                const qrCodeBuffer = Buffer.from(base64Data, 'base64');
                qrCodeCid = 'qrcode-' + Date.now();
                qrCodeAttachment = {
                    filename: 'qrcode.png',
                    content: qrCodeBuffer,
                    cid: qrCodeCid, // Content ID for embedding in HTML
                    contentType: 'image/png',
                };
                console.log('✅ QR Code converted to attachment, CID:', qrCodeCid);
            } catch (error) {
                console.error('❌ Error converting QR code to attachment:', error);
            }
        }

        const mailOptions = {
            from: `University Events <${process.env.EMAIL_FROM}>`, // Improved sender format
            to: student.email,
            subject: isPaid
                ? '🎟️ Registration Confirmed: Your University Dinner Ticket'
                : '⚠️ Action Required: University Dinner Registration',
            html: `
            <!DOCTYPE html>
            <html lang="en">
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>University Dinner Event</title>
                <style>
                    body { margin: 0; padding: 0; min-width: 100%; background-color: ${colors.bg}; font-family: 'Segoe UI', Helvetica, Arial, sans-serif; }
                    .wrapper { width: 100%; table-layout: fixed; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
                    .main-table { margin: 0 auto; max-width: 600px; width: 100%; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
                    .mobile-pad { padding: 40px; }
                    @media only screen and (max-width: 600px) {
                        .mobile-pad { padding: 20px !important; }
                        .stack-column { display: block !important; width: 100% !important; box-sizing: border-box; }
                    }
                </style>
            </head>
            <body style="margin: 0; padding: 0; background-color: ${colors.bg};">
                <center class="wrapper" style="width: 100%; table-layout: fixed; background-color: ${colors.bg}; padding-bottom: 40px;">
                    <table class="main-table" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 0 auto; max-width: 600px; background-color: #ffffff; border-radius: 12px; overflow: hidden; font-family: 'Segoe UI', Helvetica, Arial, sans-serif; margin-top: 30px;">
                        
                        <tr>
                            <td align="center" style="background-color: ${colors.primary}; padding: 40px 20px; background-image: linear-gradient(135deg, ${colors.primary} 0%, #2563eb 100%);">
                                <div style="font-size: 48px; margin-bottom: 10px;">🎓</div>
                                <h1 style="color: #ffffff; margin: 0; font-size: 26px; font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase;">Annual Dinner 2025</h1>
                                <p style="color: #bfdbfe; margin: 8px 0 0 0; font-size: 16px;">University Student Invitation</p>
                            </td>
                        </tr>

                        <tr>
                            <td class="mobile-pad" style="padding: 40px 40px 20px 40px; text-align: center;">
                                <h2 style="color: ${colors.text}; margin: 0 0 10px 0; font-size: 24px;">Hello, ${name.split(' ')[0]}!</h2>
                                <p style="color: #6b7280; font-size: 16px; line-height: 1.6; margin: 0;">
                                    ${isPaid
                    ? 'We are thrilled to confirm your seat. Your digital pass is ready below.'
                    : 'Your registration is received, but we are awaiting payment confirmation.'}
                                </p>
                            </td>
                        </tr>

                        <!-- Student ID Card Section -->
                        <tr>
                            <td style="padding: 0 20px 30px 20px;">
                                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                                    <!-- Card Header -->
                                    <tr>
                                        <td style="background-color: #0f172a; padding: 20px; background-image: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);">
                                            <table width="100%" cellpadding="0" cellspacing="0">
                                                <tr>
                                                    <td width="70%" valign="middle">
                                                        <h1 style="margin: 0; color: #ffffff; font-size: 18px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase;">University Name</h1>
                                                        <p style="margin: 5px 0 0 0; color: #14b8a6; font-size: 10px; font-weight: 600; letter-spacing: 2px; text-transform: uppercase;">Official Event Pass</p>
                                                    </td>
                                                    <td width="30%" align="right" valign="middle">
                                                        <p style="margin: 0; color: rgba(255,255,255,0.8); font-size: 10px; font-weight: 300;">Annual Dinner</p>
                                                        <p style="margin: 3px 0 0 0; color: #ffffff; font-size: 20px; font-weight: 700; font-family: monospace;">2025</p>
                                                    </td>
                                                </tr>
                                            </table>
                                        </td>
                                    </tr>
                                    
                                    <!-- Card Body -->
                                    <tr>
                                        <td style="padding: 25px; background-color: #ffffff;">
                                            <table width="100%" cellpadding="0" cellspacing="0">
                                                <!-- Photo and QR Code Row -->
                                                <tr>
                                                    <td width="40%" valign="top" align="center" style="padding-right: 15px;">
                                                        <!-- Department Logo -->
                                                        <div style="position: relative; display: inline-block; margin-bottom: 15px;">
                                                            ${departmentLogoUrl ? `
                                                            <img src="${departmentLogoUrl}" alt="${department}" style="width: 120px; height: 120px; border-radius: 50%; object-fit: cover; border: 3px solid #14b8a6; display: block; background-color: #f3f4f6;" />
                                                            ` : `
                                                            <div style="width: 120px; height: 120px; border-radius: 50%; background: linear-gradient(135deg, #14b8a6 0%, #0d9488 100%); border: 3px solid #14b8a6; display: flex; align-items: center; justify-content: center; color: #ffffff; font-size: 24px; font-weight: 700; text-transform: uppercase; letter-spacing: 2px;">
                                                                ${department.substring(0, 3).toUpperCase()}
                                                            </div>
                                                            `}
                                                            <!-- Payment Status Badge -->
                                                            <div style="position: absolute; bottom: -5px; right: -5px; background-color: ${isPaid ? '#10b981' : '#f59e0b'}; color: #ffffff; padding: 4px 10px; border-radius: 12px; font-size: 9px; font-weight: 700; border: 2px solid #ffffff;">
                                                                ${isPaid ? '✓ PAID' : 'PENDING'}
                                                            </div>
                                                        </div>
                                                        
                                                        <!-- QR Code -->
                                                        <div style="background-color: #ffffff; padding: 10px; border-radius: 8px; border: 2px solid #14b8a6; display: inline-block; margin-top: 10px;">
                                                            ${qrCodeCid ? `
                                                            <img src="cid:${qrCodeCid}" alt="QR Code" style="width: 100px; height: 100px; display: block; max-width: 100px; max-height: 100px; border: 0;" />
                                                            ` : qrCodeDataURL ? `
                                                            <img src="${qrCodeDataURL}" alt="QR Code" style="width: 100px; height: 100px; display: block; max-width: 100px; max-height: 100px; border: 0;" />
                                                            ` : `
                                                            <div style="width: 100px; height: 100px; background-color: #f3f4f6; display: table-cell; vertical-align: middle; text-align: center; color: #9ca3af; font-size: 10px;">QR Code<br />Not Available</div>
                                                            `}
                                                        </div>
                                                        <p style="margin: 8px 0 0 0; color: #64748b; font-size: 9px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; text-align: center;">Scan for Entry</p>
                                                        <p style="margin: 3px 0 0 0; color: #94a3b8; font-size: 8px; font-family: monospace; text-align: center;">${rollNo}</p>
                                                    </td>
                                                    
                                                    <!-- Student Details -->
                                                    <td width="60%" valign="top" style="padding-left: 15px;">
                                                        <h2 style="margin: 0 0 5px 0; color: #1e293b; font-size: 22px; font-weight: 700; line-height: 1.2;">${name}</h2>
                                                        <p style="margin: 0 0 20px 0; color: #14b8a6; font-size: 13px; font-weight: 600;">${department}</p>
                                                        
                                                        <table width="100%" cellpadding="0" cellspacing="0" style="margin-top: 15px;">
                                                            <tr>
                                                                <td style="padding-bottom: 12px;">
                                                                    <p style="margin: 0; color: #94a3b8; font-size: 9px; text-transform: uppercase; font-weight: 600; letter-spacing: 1px;">ID No.</p>
                                                                    <p style="margin: 3px 0 0 0; color: #1e293b; font-size: 16px; font-weight: 700; font-family: monospace;">${rollNo}</p>
                                                                </td>
                                                            </tr>
                                                            <tr>
                                                                <td style="padding-bottom: 12px;">
                                                                    <p style="margin: 0; color: #94a3b8; font-size: 9px; text-transform: uppercase; font-weight: 600; letter-spacing: 1px;">Semester</p>
                                                                    <p style="margin: 3px 0 0 0; color: #1e293b; font-size: 13px; font-weight: 600;">${semester} <span style="color: #cbd5e1; font-weight: 300;">|</span> Section ${section}</p>
                                                                </td>
                                                            </tr>
                                                            <tr>
                                                                <td style="padding-bottom: 12px;">
                                                                    <p style="margin: 0; color: #94a3b8; font-size: 9px; text-transform: uppercase; font-weight: 600; letter-spacing: 1px;">Contact</p>
                                                                    <p style="margin: 3px 0 0 0; color: #1e293b; font-size: 13px; font-weight: 600;">${phoneNumber}</p>
                                                                </td>
                                                            </tr>
                                                            <tr>
                                                                <td style="padding-bottom: 12px;">
                                                                    <p style="margin: 0; color: #94a3b8; font-size: 9px; text-transform: uppercase; font-weight: 600; letter-spacing: 1px;">Event</p>
                                                                    <p style="margin: 3px 0 0 0; color: #1e293b; font-size: 13px; font-weight: 600;">Annual Dinner 2025</p>
                                                                </td>
                                                            </tr>
                                                            ${student.verificationToken ? `
                                                            <tr>
                                                                <td>
                                                                    <p style="margin: 0; color: #94a3b8; font-size: 9px; text-transform: uppercase; font-weight: 600; letter-spacing: 1px;">Verification</p>
                                                                    <p style="margin: 3px 0 0 0; color: #64748b; font-size: 8px; font-family: monospace; word-break: break-all;">TOKEN: ${verificationToken ? verificationToken.substring(0, 16) + '...' : 'N/A'}</p>
                                                                </td>
                                                            </tr>
                                                            ` : ''}
                                                        </table>
                                                    </td>
                                                </tr>
                                            </table>
                                        </td>
                                    </tr>
                                    
                                    <!-- Card Footer -->
                                    <tr>
                                        <td style="background-color: #f8fafc; padding: 12px 25px; border-top: 1px solid #e2e8f0;">
                                            <table width="100%" cellpadding="0" cellspacing="0">
                                                <tr>
                                                    <td>
                                                        <p style="margin: 0; color: #94a3b8; font-size: 8px; text-transform: uppercase; font-weight: 600; letter-spacing: 2px;">Authorized Student Card</p>
                                                    </td>
                                                    <td align="right">
                                                        <div style="display: inline-block;">
                                                            <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background-color: #14b8a6; margin-left: 3px;"></span>
                                                            <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background-color: #0f172a; margin-left: 3px;"></span>
                                                            <span style="display: inline-block; width: 6px; height: 6px; border-radius: 50%; background-color: #14b8a6; margin-left: 3px;"></span>
                                                        </div>
                                                    </td>
                                                </tr>
                                            </table>
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>


                        <tr>
                            <td style="padding: 0 40px 40px 40px;">
                                ${!isPaid ? `
                                    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fffbeb; border: 1px solid #fcd34d; border-radius: 6px; margin-bottom: 20px;">
                                        <tr>
                                            <td style="padding: 15px;">
                                                <p style="margin: 0; color: ${colors.warning}; font-size: 14px; text-align: center;">
                                                    <strong>⚠️ Action Needed:</strong> Please clear your dues at the accounts office to activate this pass.
                                                </p>
                                            </td>
                                        </tr>
                                    </table>
                                ` : ''}
                                
                               
                            </td>
                        </tr>

                        <tr>
                            <td style="background-color: #f8fafc; padding: 30px; text-align: center; border-top: 1px solid #e2e8f0;">
                                <p style="margin: 0; color: #94a3b8; font-size: 12px;">© 2025 University Event Management System</p>
                                <p style="margin: 5px 0 0 0; color: #cbd5e1; font-size: 12px;">Automated notification sent to ${student.email}</p>
                            </td>
                        </tr>
                    </table>
                </center>
            </body>
            </html>
            `,
            attachments: qrCodeAttachment ? [qrCodeAttachment] : [],
        };

        const info = await transporter.sendMail(mailOptions);
        console.log(` Email sent to ${student.email} | ID: ${info.messageId}`);
        return info;
    } catch (error) {
        console.error(`❌ Email failed for ${student?.email || 'Unknown'}:`, error.message);
        throw error;
    }
};

module.exports = { sendStudentCard };
