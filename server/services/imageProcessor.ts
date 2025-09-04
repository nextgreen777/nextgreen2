import { createCanvas, loadImage } from "canvas";

export interface EntryLineData {
  signal: 'BUY' | 'SELL' | 'HOLD';
  entryZone: string;
  currentPrice: string;
  confidence: number;
}

export class ImageProcessor {
  
  /**
   * Desenha uma linha horizontal na imagem indicando a zona de entrada
   */
  async drawEntryLine(imageBase64: string, entryData: EntryLineData): Promise<string> {
    try {
      // Converter base64 para buffer
      const imageBuffer = Buffer.from(imageBase64, 'base64');
      
      // Carregar imagem no canvas
      const image = await loadImage(imageBuffer);
      const canvas = createCanvas(image.width, image.height);
      const ctx = canvas.getContext('2d');
      
      // Desenhar a imagem original
      ctx.drawImage(image, 0, 0, image.width, image.height);
      
      const width = image.width;
      const height = image.height;
      
      // Configurar estilo da linha baseado no sinal
      const lineColor = this.getLineColor(entryData.signal);
      const lineWidth = Math.max(2, Math.floor(width * 0.003)); // Linha proporcional ao tamanho
      
      // Calcular posição vertical da linha (centro da imagem como padrão)
      const lineY = height * 0.5; // Centro vertical
      
      // Desenhar linha horizontal principal  
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = lineWidth;
      ctx.setLineDash([]);
      
      // Linha principal (80% da largura, centrada)
      const lineStartX = width * 0.1;
      const lineEndX = width * 0.9;
      
      ctx.beginPath();
      ctx.moveTo(lineStartX, lineY);
      ctx.lineTo(lineEndX, lineY);
      ctx.stroke();
      
      // Desenhar setas nas extremidades indicando direção
      ctx.fillStyle = lineColor;
      this.drawArrow(ctx, lineStartX + 20, lineY, entryData.signal, lineWidth);
      this.drawArrow(ctx, lineEndX - 20, lineY, entryData.signal, lineWidth);
      
      // Adicionar texto com informações da entrada
      this.drawEntryText(ctx, width, height, lineY, entryData, lineColor);
      
      // Converter canvas para base64
      const processedImageBase64 = canvas.toBuffer('image/png').toString('base64');
      
      console.log("Image processing completed. Entry line added for signal:", entryData.signal);
      
      return processedImageBase64;
      
    } catch (error) {
      console.error("Erro ao processar imagem:", error);
      console.log("Returning original image due to error");
      // Retornar imagem original em caso de erro
      return imageBase64;
    }
  }
  
  /**
   * Retorna a cor da linha baseada no sinal
   */
  private getLineColor(signal: 'BUY' | 'SELL' | 'HOLD'): string {
    switch (signal) {
      case 'BUY':
        return '#00ff00'; // Verde brilhante
      case 'SELL':
        return '#ff0000'; // Vermelho brilhante
      case 'HOLD':
        return '#ffff00'; // Amarelo
      default:
        return '#ffffff'; // Branco padrão
    }
  }
  
  /**
   * Desenha setas nas extremidades da linha
   */
  private drawArrow(ctx: any, x: number, y: number, signal: 'BUY' | 'SELL' | 'HOLD', lineWidth: number) {
    const arrowSize = lineWidth * 3;
    
    ctx.beginPath();
    if (signal === 'BUY') {
      // Seta para cima (compra)
      ctx.moveTo(x, y);
      ctx.lineTo(x - arrowSize, y + arrowSize);
      ctx.lineTo(x + arrowSize, y + arrowSize);
    } else if (signal === 'SELL') {
      // Seta para baixo (venda)
      ctx.moveTo(x, y);
      ctx.lineTo(x - arrowSize, y - arrowSize);
      ctx.lineTo(x + arrowSize, y - arrowSize);
    } else {
      // Círculo para HOLD
      ctx.arc(x, y, arrowSize, 0, 2 * Math.PI);
    }
    ctx.closePath();
    ctx.fill();
  }
  
  /**
   * Adiciona texto com informações da entrada
   */
  private drawEntryText(ctx: any, width: number, height: number, lineY: number, entryData: EntryLineData, color: string) {
    const fontSize = Math.max(12, Math.floor(width * 0.02));
    ctx.font = `bold ${fontSize}px Arial`;
    ctx.fillStyle = color;
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 2;
    
    // Texto principal
    const mainText = `${entryData.signal} - ${entryData.entryZone}`;
    const textWidth = ctx.measureText(mainText).width;
    const textX = (width - textWidth) / 2;
    const textY = lineY - fontSize - 10;
    
    // Desenhar contorno preto para legibilidade
    ctx.strokeText(mainText, textX, textY);
    ctx.fillText(mainText, textX, textY);
    
    // Texto de confiança
    const confidenceText = `Confiança: ${entryData.confidence}%`;
    const confidenceWidth = ctx.measureText(confidenceText).width;
    const confidenceX = (width - confidenceWidth) / 2;
    const confidenceY = lineY + fontSize + 20;
    
    ctx.strokeText(confidenceText, confidenceX, confidenceY);
    ctx.fillText(confidenceText, confidenceX, confidenceY);
  }
}

// Exportar instância singleton
export const imageProcessor = new ImageProcessor();