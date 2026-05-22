import { Request, Response } from 'express';
import { lookupProductByUrl } from '../services/product.service';

export async function lookupProduct(req: Request, res: Response): Promise<void> {
  const url = req.query.url as string | undefined;

  if (!url) {
    res.status(400).json({ error: 'Parâmetro "url" é obrigatório.' });
    return;
  }

  try {
    const result = await lookupProductByUrl(decodeURIComponent(url));
    res.json(result);
  } catch (err: any) {
    const message: string =
      err?.message || 'Não foi possível buscar as informações do produto.';
    res.status(422).json({ error: message });
  }
}
