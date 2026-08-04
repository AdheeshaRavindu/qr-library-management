package com.slms.book.service;

import com.google.zxing.BarcodeFormat;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import org.springframework.stereotype.Service;

import javax.imageio.ImageIO;
import java.awt.Color;
import java.awt.Font;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;

@Service
public class QrCodeService {

    public byte[] generatePng(String content, int size) {
        try {
            QRCodeWriter writer = new QRCodeWriter();
            BitMatrix matrix = writer.encode(content, BarcodeFormat.QR_CODE, size, size);
            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            MatrixToImageWriter.writeToStream(matrix, "PNG", outputStream);
            return outputStream.toByteArray();
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to generate QR code", ex);
        }
    }

    /**
     * Printable label: title, author, copy code, shelf code, and QR image.
     * The QR payload remains the raw {@code token} string (scan looks up by token only).
     */
    public byte[] generateLabelPng(
            String token, String title, String author, String copyCode, String shelfCode, int qrSize) {
        try {
            QRCodeWriter writer = new QRCodeWriter();
            BitMatrix matrix = writer.encode(token, BarcodeFormat.QR_CODE, qrSize, qrSize);
            BufferedImage qrImage = MatrixToImageWriter.toBufferedImage(matrix);
            int width = qrSize + 48;
            int headerHeight = 136;
            BufferedImage label = new BufferedImage(width, qrSize + headerHeight, BufferedImage.TYPE_INT_RGB);
            Graphics2D graphics = label.createGraphics();
            graphics.setColor(Color.WHITE);
            graphics.fillRect(0, 0, width, label.getHeight());
            graphics.setRenderingHint(RenderingHints.KEY_TEXT_ANTIALIASING, RenderingHints.VALUE_TEXT_ANTIALIAS_ON);

            int maxTextWidth = width - 48;
            graphics.setColor(new Color(31, 77, 58));
            graphics.setFont(new Font("SansSerif", Font.BOLD, 16));
            drawTrimmed(graphics, title, 24, 26, maxTextWidth);

            graphics.setFont(new Font("SansSerif", Font.PLAIN, 13));
            graphics.setColor(new Color(20, 35, 28));
            drawTrimmed(graphics, author, 24, 48, maxTextWidth);

            String codeLabel = "COPY: " + (copyCode == null || copyCode.isBlank() ? token : copyCode);
            graphics.setFont(new Font("SansSerif", Font.PLAIN, 12));
            graphics.setColor(new Color(80, 95, 88));
            drawTrimmed(graphics, codeLabel, 24, 70, maxTextWidth);

            String shelfLabel = "SHELF: " + (shelfCode == null || shelfCode.isBlank() ? "Unassigned" : shelfCode);
            graphics.setFont(new Font("SansSerif", Font.BOLD, 16));
            graphics.setColor(new Color(184, 147, 90));
            drawTrimmed(graphics, shelfLabel, 24, 96, maxTextWidth);

            graphics.drawImage(qrImage, 24, 112, null);
            graphics.dispose();

            ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
            ImageIO.write(label, "PNG", outputStream);
            return outputStream.toByteArray();
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to generate QR label", ex);
        }
    }

    private void drawTrimmed(Graphics2D graphics, String value, int x, int y, int maxWidth) {
        String original = value == null ? "" : value;
        String text = original;
        while (graphics.getFontMetrics().stringWidth(text) > maxWidth && text.length() > 1) {
            text = text.substring(0, text.length() - 2);
        }
        graphics.drawString(text.length() < original.length() ? text + "…" : text, x, y);
    }
}
