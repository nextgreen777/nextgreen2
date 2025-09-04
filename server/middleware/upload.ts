import multer from 'multer';
import path from 'path';

// Configuração do multer para upload de imagens
const storage = multer.memoryStorage(); // Armazena na memória para converter em base64

const fileFilter = (req: any, file: any, cb: any) => {
  // Aceita apenas imagens
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Apenas arquivos de imagem são permitidos'), false);
  }
};

export const uploadMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB máximo
  }
});

// Middleware para converter imagem para base64
export const convertToBase64 = (req: any, res: any, next: any) => {
  if (req.file) {
    req.imageBase64 = req.file.buffer.toString('base64');
  }
  next();
};