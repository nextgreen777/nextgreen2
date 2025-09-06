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
      
      // Create optimized canvas - use original size for speed
      const scaleFactor = 1; // Remove 2x scaling for performance
      const canvas = createCanvas(image.width, image.height);
      const ctx = canvas.getContext('2d');
      
      // Configure basic but fast rendering
      ctx.imageSmoothingEnabled = true;
      
      // Draw the original image
      ctx.drawImage(image, 0, 0, image.width, image.height);
      
      // Draw optimized entry lines
      await this.drawOptimizedEntryLine(ctx, image.width, image.height, entryData);
      
      // Direct canvas to buffer conversion
      const optimizedBuffer = canvas.toBuffer('image/png');
      
      console.log("Enhanced image processing completed");
      return optimizedBuffer.toString('base64');
      
    } catch (error) {
      console.error("Enhanced image processing error:", error);
      // Fallback to original image
      return imageBase64;
    }
  }
  
  /**
   * Simple image processing for speed
   */
  private async enhanceImageQuality(imageBuffer: Buffer): Promise<Buffer> {
    try {
      // Minimal processing for performance
      return await sharp(imageBuffer)
        .png({ quality: 90, compressionLevel: 6 }) // Good quality but faster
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
   * Draw optimized entry line - fast and clean
   */
  private async drawOptimizedEntryLine(ctx: CanvasRenderingContext2D, width: number, height: number, entryData: EntryLineData) {
    const lineColor = this.getOptimizedLineColor(entryData.signal);
    const lineWidth = Math.max(3, Math.floor(width * 0.002)); // Optimized thickness
    
    // Calculate simple entry line position
    const lineY = height * 0.5;
    const lineStartX = width * 0.08;
    const lineEndX = width * 0.92;
    
    // Draw simple entry line - no glow effects for speed
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = lineWidth;
    ctx.setLineDash([]);
    
    ctx.beginPath();
    ctx.moveTo(lineStartX, lineY);
    ctx.lineTo(lineEndX, lineY);
    ctx.stroke();
    
    // Draw simple arrows
    this.drawSimpleArrows(ctx, lineStartX, lineEndX, lineY, entryData.signal, lineWidth, lineColor);
  }
  
  
  /**
   * Draw simple arrows - optimized for speed
   */
  private drawSimpleArrows(ctx: CanvasRenderingContext2D, startX: number, endX: number, y: number, signal: string, lineWidth: number, color: string) {
    const arrowSize = lineWidth * 2;
    
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    
    // Draw single arrow in center for clarity
    const arrowX = (startX + endX) / 2;
    this.drawBasicArrow(ctx, arrowX, y, signal, arrowSize);
  }
  
  /**
   * Draw basic arrow - simple triangle
   */
  private drawBasicArrow(ctx: CanvasRenderingContext2D, x: number, y: number, signal: string, size: number) {
    ctx.save();
    
    const direction = signal === 'BUY' ? -1 : 1;
    const arrowHeight = size;
    const arrowWidth = size * 0.7;
    
    ctx.translate(x, y);
    
    ctx.beginPath();
    // Simple triangle arrow
    ctx.moveTo(0, -arrowHeight / 2 * direction);
    ctx.lineTo(-arrowWidth / 2, arrowHeight / 2 * direction);
    ctx.lineTo(arrowWidth / 2, arrowHeight / 2 * direction);
    ctx.closePath();
    
    ctx.fill();
    
    ctx.restore();
  }
  
  
  
  
  
  /**
   * Get optimized color for fast rendering
   */
  private getOptimizedLineColor(signal: string): string {
    return signal === 'BUY' 
      ? 'rgb(34, 197, 94)'  // Professional green
      : 'rgb(239, 68, 68)';  // Professional red
  }
  
}