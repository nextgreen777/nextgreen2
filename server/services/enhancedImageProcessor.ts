import { createCanvas, loadImage, CanvasRenderingContext2D, Canvas } from '@napi-rs/canvas';
import sharp from 'sharp';

interface EntryLineData {
  signal: 'BUY' | 'SELL';
  entryZone: string;
  currentPrice: string;
  confidence: number;
  pattern: string;
  entryDetails: string;
  trend: string;
}

export class EnhancedImageProcessor {
  
  /**
   * Process and enhance image with entry lines using high-quality rendering
   */
  async drawEntryLine(imageBase64: string, entryData: EntryLineData): Promise<string> {
    try {
      console.log("Starting enhanced image processing...");
      
      // Pre-process image with Sharp for better quality
      const imageBuffer = Buffer.from(imageBase64, 'base64');
      const enhancedBuffer = await this.enhanceImageQuality(imageBuffer);
      
      // Load enhanced image
      const image = await loadImage(enhancedBuffer);
      
      // Create high-quality canvas with proper scaling
      const scaleFactor = 2; // 2x scaling for better quality
      const canvas = createCanvas(image.width * scaleFactor, image.height * scaleFactor);
      const ctx = canvas.getContext('2d');
      
      // Configure high-quality rendering
      this.configureHighQualityContext(ctx, scaleFactor);
      
      // Draw the enhanced original image
      ctx.drawImage(image, 0, 0, image.width * scaleFactor, image.height * scaleFactor);
      
      // Draw high-quality entry lines and text
      await this.drawHighQualityEntryLine(ctx, image.width * scaleFactor, image.height * scaleFactor, entryData);
      
      // Scale back and optimize output
      const finalCanvas = this.scaleDownCanvas(canvas, image.width, image.height);
      const optimizedBuffer = await this.optimizeOutput(finalCanvas);
      
      console.log("Enhanced image processing completed");
      return optimizedBuffer.toString('base64');
      
    } catch (error) {
      console.error("Enhanced image processing error:", error);
      // Fallback to original image
      return imageBase64;
    }
  }
  
  /**
   * Enhance image quality using Sharp
   */
  private async enhanceImageQuality(imageBuffer: Buffer): Promise<Buffer> {
    try {
      return await sharp(imageBuffer)
        .sharpen(0.5, 1, 2) // Subtle sharpening (sigma, flat, jagged)
        .normalize() // Normalize contrast and brightness
        .modulate({ 
          brightness: 1.05, // Slight brightness boost
          saturation: 1.1,  // Slight saturation boost
          hue: 0 
        })
        .png({ quality: 100, compressionLevel: 0 }) // Maximum quality PNG
        .toBuffer();
    } catch (error) {
      console.warn("Image enhancement failed, using original:", error);
      return imageBuffer;
    }
  }
  
  /**
   * Configure canvas context for high-quality rendering
   */
  private configureHighQualityContext(ctx: CanvasRenderingContext2D, scaleFactor: number) {
    // Enable high-quality rendering
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    
    // Set high-quality line rendering
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.miterLimit = 10;
    
    console.log(`Canvas configured for ${scaleFactor}x high-quality rendering`);
  }
  
  /**
   * Draw clean entry line with arrows only - no text
   */
  private async drawHighQualityEntryLine(ctx: CanvasRenderingContext2D, width: number, height: number, entryData: EntryLineData) {
    const lineColor = this.getHighQualityLineColor(entryData.signal);
    const lineWidth = Math.max(4, Math.floor(width * 0.003)); // Slightly thicker for visibility
    
    // Calculate professional entry line position
    const lineY = height * 0.5;
    const lineStartX = width * 0.08;
    const lineEndX = width * 0.92;
    
    // Draw subtle glow effect for better visibility
    this.drawGlowEffect(ctx, lineStartX, lineEndX, lineY, lineColor, lineWidth * 1.5);
    
    // Draw main entry line with anti-aliasing
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = lineWidth;
    ctx.setLineDash([]);
    ctx.shadowBlur = 2;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = 1;
    
    ctx.beginPath();
    ctx.moveTo(lineStartX, lineY);
    ctx.lineTo(lineEndX, lineY);
    ctx.stroke();
    
    // Reset shadow for arrows
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    
    // Draw clean arrows
    this.drawHighQualityArrows(ctx, lineStartX, lineEndX, lineY, entryData.signal, lineWidth, lineColor);
  }
  
  /**
   * Draw subtle glow effect for better visibility
   */
  private drawGlowEffect(ctx: CanvasRenderingContext2D, startX: number, endX: number, y: number, color: string, glowSize: number) {
    ctx.save();
    
    // Create gradient for glow
    const gradient = ctx.createLinearGradient(startX, y - glowSize, startX, y + glowSize);
    const glowColor = color.replace('rgb', 'rgba').replace(')', ', 0.1)');
    
    gradient.addColorStop(0, 'transparent');
    gradient.addColorStop(0.3, glowColor);
    gradient.addColorStop(0.7, glowColor);
    gradient.addColorStop(1, 'transparent');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(startX - 10, y - glowSize, endX - startX + 20, glowSize * 2);
    
    ctx.restore();
  }
  
  /**
   * Draw clean arrows indicating direction
   */
  private drawHighQualityArrows(ctx: CanvasRenderingContext2D, startX: number, endX: number, y: number, signal: string, lineWidth: number, color: string) {
    const arrowSize = lineWidth * 2.5;
    
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(1, lineWidth / 3);
    
    // Draw arrows at strategic positions for clear indication
    const arrowPositions = [
      startX + 30,
      (startX + endX) / 2,
      endX - 30
    ];
    
    arrowPositions.forEach(x => {
      this.drawSmoothArrow(ctx, x, y, signal, arrowSize);
    });
  }
  
  /**
   * Draw smooth arrow with bezier curves
   */
  private drawSmoothArrow(ctx: CanvasRenderingContext2D, x: number, y: number, signal: string, size: number) {
    ctx.save();
    
    const direction = signal === 'BUY' ? -1 : 1;
    const arrowHeight = size * 1.2;
    const arrowWidth = size * 0.8;
    
    ctx.translate(x, y);
    
    ctx.beginPath();
    // Arrow body with smooth curves
    ctx.moveTo(0, -arrowHeight / 2 * direction);
    ctx.quadraticCurveTo(-arrowWidth / 2, 0, -arrowWidth / 4, arrowHeight / 2 * direction);
    ctx.lineTo(arrowWidth / 4, arrowHeight / 2 * direction);
    ctx.quadraticCurveTo(arrowWidth / 2, 0, 0, -arrowHeight / 2 * direction);
    ctx.closePath();
    
    ctx.fill();
    ctx.stroke();
    
    ctx.restore();
  }
  
  
  
  
  /**
   * Scale down canvas while maintaining quality
   */
  private scaleDownCanvas(sourceCanvas: Canvas, targetWidth: number, targetHeight: number): Canvas {
    const targetCanvas = createCanvas(targetWidth, targetHeight);
    const targetCtx = targetCanvas.getContext('2d');
    
    // High-quality scaling
    targetCtx.imageSmoothingEnabled = true;
    targetCtx.imageSmoothingQuality = 'high';
    
    targetCtx.drawImage(sourceCanvas as any, 0, 0, targetWidth, targetHeight);
    
    return targetCanvas;
  }
  
  /**
   * Optimize final output using Sharp
   */
  private async optimizeOutput(canvas: Canvas): Promise<Buffer> {
    try {
      const canvasBuffer = canvas.toBuffer('image/png');
      
      return await sharp(canvasBuffer)
        .png({ 
          quality: 95,
          compressionLevel: 6,
          palette: true,
          colors: 256
        })
        .toBuffer();
        
    } catch (error) {
      console.warn("Output optimization failed:", error);
      return canvas.toBuffer('image/png');
    }
  }
  
  /**
   * Get high-quality color with proper contrast
   */
  private getHighQualityLineColor(signal: string): string {
    return signal === 'BUY' 
      ? 'rgb(34, 197, 94)'  // Professional green
      : 'rgb(239, 68, 68)';  // Professional red
  }
  
  /**
   * Get lighter version of color for secondary text
   */
  private getLighterColor(color: string): string {
    const match = color.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
    if (match) {
      const [, r, g, b] = match.map(Number);
      return `rgba(${r}, ${g}, ${b}, 0.8)`;
    }
    return color;
  }
}