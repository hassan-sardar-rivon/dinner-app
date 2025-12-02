const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const { generateQRCode } = require('./qrCodeService');
const { getDepartmentLogoPath } = require('../utils/departmentLogos');

/**
 * Generate student ID card as PDF
 * @param {Object} student - Student data
 * @returns {Promise<string>} - Path to generated PDF file
 */
const generateStudentCard = async (student) => {
    try {
        // Log incoming student data
        console.log('🎴 Starting card generation for:', {
            id: student._id,
            name: student.name,
            rollNo: student.rollNo,
            studentImage: student.studentImage ? 'Present' : 'Missing'
        });

        const cardsDir = path.join(__dirname, '../cards');
        if (!fs.existsSync(cardsDir)) {
            fs.mkdirSync(cardsDir);
        }

        const fileName = `card-${student._id}.pdf`;
        const filePath = path.join(cardsDir, fileName);

        // Generate QR code
        const qrCodeDataURL = await generateQRCode(student._id.toString());
        const qrCodeBuffer = Buffer.from(qrCodeDataURL.split(',')[1], 'base64');

        // Create PDF document (increased height: 85.6mm x 85mm = 242.65pt x 241pt)
        const doc = new PDFDocument({ size: [242.65, 241], margin: 0 });
        const writeStream = fs.createWriteStream(filePath);
        doc.pipe(writeStream);

        // Card dimensions
        const cardWidth = 242.65;
        const cardHeight = 241;

        // ==================== FRONT SIDE ====================
        // Off-white background (cream/beige color)
        doc.rect(0, 0, cardWidth, cardHeight).fill('#faf9f6');

        // Title: "ANNUAL DINNER ENTRY PASS"
        doc.fontSize(11)
            .fillColor('#000000')
            .font('Helvetica-Bold')
            .text('ANNUAL DINNER ENTRY PASS', 10, 12, {
                align: 'center',
                width: cardWidth - 20
            });

        // Department logo frame (rectangle with border)
        const logoY = 30;
        const logoSize = 55;
        const logoX = (cardWidth - logoSize) / 2;

        // Draw rectangle frame for department logo
        doc.rect(logoX, logoY, logoSize, logoSize)
            .stroke('#000000')
            .lineWidth(1.5);

        // Get department logo path
        const departmentLogoPath = getDepartmentLogoPath(student.department);
        
        // Try to load department logo from file system
        try {
            const logoPath = path.join(__dirname, '../public', departmentLogoPath);
            
            if (fs.existsSync(logoPath)) {
                // Load and draw department logo
                doc.image(logoPath, logoX + 2, logoY + 2, {
                    width: logoSize - 4,
                    height: logoSize - 4,
                    fit: [logoSize - 4, logoSize - 4],
                    align: 'center',
                    valign: 'center'
                });
                console.log(`✅ Department logo added to card: ${departmentLogoPath}`);
            } else {
                // If logo file doesn't exist, draw department abbreviation
                console.log(`⚠️ Department logo not found at ${logoPath}, using text fallback`);
                doc.fontSize(10)
                    .font('Helvetica-Bold')
                    .fillColor('#000000')
                    .text(student.department.substring(0, 3).toUpperCase(), logoX + logoSize / 2, logoY + logoSize / 2 - 5, {
                        align: 'center',
                        width: logoSize
                    });
            }
        } catch (err) {
            console.error('❌ Error loading department logo:', err.message);
            // Fallback: Draw department abbreviation
            doc.fontSize(10)
                .font('Helvetica-Bold')
                .fillColor('#000000')
                .text(student.department.substring(0, 3).toUpperCase(), logoX + logoSize / 2, logoY + logoSize / 2 - 5, {
                    align: 'center',
                    width: logoSize
                });
        }

        // Student details (below photo)
        const detailsStartY = photoY + photoSize + 8;
        let detailsY = detailsStartY;

        doc.fontSize(7)
            .font('Helvetica')
            .fillColor('#000000');

        // NAME
        doc.font('Helvetica-Bold')
            .text('NAME:', 15, detailsY);
        doc.font('Helvetica')
            .text(student.name, 50, detailsY);
        detailsY += 9;

        // DEPT
        doc.font('Helvetica-Bold')
            .text('DEPT:', 15, detailsY);
        doc.font('Helvetica')
            .text(student.department, 50, detailsY);
        detailsY += 9;

        //Roll number
        doc.font('Helvetica-Bold')
            .text('ROLL NO:', 15, detailsY);
        doc.font('Helvetica')
            .text(student.rollNo, 50, detailsY);
        detailsY += 9;
        // SEM & SEC
        doc.font('Helvetica-Bold')
            .text('SEM:', 15, detailsY);
        doc.font('Helvetica')
            .text(`${student.semester}  SEC: ${student.section}`, 50, detailsY);
        detailsY += 9;

        // ID NO (Roll No)
        doc.font('Helvetica-Bold')
            .text('ID NO:', 15, detailsY);
        doc.font('Helvetica')
            .text(student.rollNo, 50, detailsY);
        detailsY += 9;

        // PHONE
        doc.font('Helvetica-Bold')
            .text('PHONE:', 15, detailsY);
        doc.font('Helvetica')
            .text(student.phoneNumber, 50, detailsY);

        // University seal/logo placeholder at bottom center
        const sealSize = 30;
        const sealX = (cardWidth - sealSize) / 2;
        const sealY = cardHeight - 45;

        // Draw circular seal placeholder
        doc.circle(sealX + sealSize / 2, sealY + sealSize / 2, sealSize / 2)
            .stroke('#000000')
            .lineWidth(1);

        // Add "U" in center as placeholder

        // ==================== BACK SIDE ====================
        doc.addPage({ size: [242.65, 241], margin: 0 });

        // Off-white background (matching front)
        doc.rect(0, 0, cardWidth, cardHeight).fill('#faf9f6');

        // QR Code frame (rectangle with border)
        const qrSize = 100;
        const qrX = (cardWidth - qrSize) / 2;
        const qrY = 25;

        // Draw rectangle frame for QR code
        doc.rect(qrX, qrY, qrSize, qrSize)
            .stroke('#000000')
            .lineWidth(1.5);

        // QR Code (with padding inside frame)
        doc.image(qrCodeBuffer, qrX + 3, qrY + 3, {
            width: qrSize - 6,
            height: qrSize - 6
        });

        // "SCAN FOR ENTRY" text below QR code
        doc.fontSize(9)
            .fillColor('#000000')
            .font('Helvetica-Bold')
            .text('SCAN FOR ENTRY', 15, qrY + qrSize + 8, {
                align: 'center',
                width: cardWidth - 30
            });

        // Event details at bottom
        const footerY = cardHeight - 50;
        // Get event date from environment or use default
        const eventDate = process.env.EVENT_DATE || 'OCT 26, 2024, 7 PM';
        doc.fontSize(6)
            .fillColor('#000000')
            .font('Helvetica')
            .text(`VALID FOR: ${eventDate}`, 1, footerY, {
                align: 'center',
                width: cardWidth - 30
            });

        doc.fontSize(6)
            .font('Helvetica-Bold')
            .text('NON-TRANSFERABLE', 15, footerY + 8, {
                align: 'center',
                width: cardWidth - 30
            });

        doc.fontSize(6)
            .font('Helvetica')
            .text('EVENT POLICIES APPLY', 15, footerY + 16, {
                align: 'center',
                width: cardWidth - 30
            });

        doc.end();

        // Wait for PDF to be written
        await new Promise((resolve, reject) => {
            writeStream.on('finish', resolve);
            writeStream.on('error', reject);
        });

        return filePath;
    } catch (error) {
        console.error('Error generating student card:', error);
        throw new Error('Failed to generate student card');
    }
};

module.exports = { generateStudentCard };
