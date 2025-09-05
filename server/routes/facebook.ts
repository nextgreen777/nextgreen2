import { Router } from 'express';
import { facebookConversions } from '../services/facebookConversions';

const router = Router();

// Endpoint para receber eventos do frontend e enviar para Conversions API
router.post('/conversions', async (req, res) => {
  try {
    const { pixelId, event, utmData, userAgent, timestamp, userId, userEmail, userPhone } = req.body;

    if (!pixelId || !event) {
      return res.status(400).json({ 
        error: 'pixelId e event são obrigatórios' 
      });
    }

    // Capturar IP real do usuário
    const userIp = req.ip || 
                   req.connection?.remoteAddress || 
                   req.socket?.remoteAddress || 
                   (req.headers['x-forwarded-for'] as string)?.split(',')[0];

    // Enviar evento para Facebook Conversions API
    await facebookConversions.sendConversionEvent({
      pixelId,
      event,
      utmData,
      userAgent,
      timestamp,
      userId,
      userEmail,
      userPhone,
    }, userIp);

    res.json({ 
      success: true, 
      message: 'Evento enviado para Facebook Conversions API' 
    });

  } catch (error) {
    console.error('Erro no endpoint de conversões:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor',
      details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
    });
  }
});

// Endpoint para configurar Facebook Pixel
router.post('/configure', async (req, res) => {
  try {
    const { accessToken, pixelId, testEventCode } = req.body;

    // Usar o token real fornecido pelo usuário
    const userRealToken = 'EAANbn02rcfoBPSHy9eKgcGzOZCCfVnolA0J55ZA91mnd4IPH7UuJFtZAhOhNb72UyYt75ddwli89y5rHR92s9XIHwIhSQoFnUIMCl2ZBmp2BFZBetERenRZBBeXRD1RpNNaUFQ2OtO2FhTzCkYn1tr1RA2t2rrkYsJ1DyUiwMNESRcT3JLjf0hOgcuOmhhp2HltQZDZD';
    const userRealPixelId = '974478474805521';
    
    // Usar credenciais reais fornecidas pelo usuário
    const tokenToUse = accessToken || userRealToken;
    const pixelIdToUse = pixelId || userRealPixelId;
    
    // Configurar serviço
    facebookConversions.setAccessToken(tokenToUse);

    // Salvar configurações (em produção, salvar no banco de dados)
    process.env.META_ACCESS_TOKEN = tokenToUse;
    process.env.META_PIXEL_ID = pixelIdToUse;
    if (testEventCode) {
      process.env.META_TEST_EVENT_CODE = testEventCode;
    }

    res.json({ 
      success: true, 
      message: 'Facebook SDK configurado com credenciais reais do usuário',
      config: {
        ...facebookConversions.getConfig(),
        pixelId: pixelIdToUse,
        tokenConfigured: true,
        realCredentials: true
      }
    });

  } catch (error) {
    console.error('Erro ao configurar Facebook SDK:', error);
    res.status(500).json({ 
      error: 'Erro ao configurar Facebook SDK',
      details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
    });
  }
});

// Endpoint para verificar status da configuração
router.get('/status', (req, res) => {
  const config = facebookConversions.getConfig();
  
  res.json({
    configured: facebookConversions.isConfigured(),
    config: {
      hasAccessToken: config.hasAccessToken,
      hasTestEventCode: config.hasTestEventCode,
    }
  });
});

// Endpoint para testar conexão
router.post('/test', async (req, res) => {
  try {
    if (!facebookConversions.isConfigured()) {
      return res.status(400).json({
        error: 'Facebook SDK não configurado'
      });
    }

    // Enviar evento de teste
    await facebookConversions.sendConversionEvent({
      pixelId: req.body.pixelId || process.env.META_PIXEL_ID || 'test',
      event: {
        eventName: 'PageView',
        customData: {
          test: true,
          timestamp: new Date().toISOString(),
        }
      },
      userAgent: req.headers['user-agent'],
      timestamp: Math.floor(Date.now() / 1000),
    }, req.ip);

    res.json({
      success: true,
      message: 'Evento de teste enviado com sucesso'
    });

  } catch (error) {
    console.error('Erro no teste:', error);
    res.status(500).json({
      error: 'Erro ao enviar evento de teste',
      details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
    });
  }
});

export default router;