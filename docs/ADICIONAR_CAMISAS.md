# Como adicionar camisas

Pré-requisito: Supabase configurado e seu usuário com `role = 'admin'` (veja README.md).

## Um por um (recomendado para começar)
1. Entre no site e abra `/admin/camisas` > **Nova camisa**.
2. Preencha título, slug (URL, ex.: `titular-1993`), ano, temporada, fabricante, patrocinador, categoria, descrição e curiosidades. Se houver vídeo, informe uma URL do YouTube, como `https://youtu.be/ID` ou `https://www.youtube.com/watch?v=ID`. Só escreva fatos verificáveis.
3. Envie a **ilustração principal** (PNG/WebP/JPG até 8 MB). Prefira PNG ou WebP com fundo transparente, para a camisa flutuar no palco.
4. Opcional: envie imagens extras na galeria.
5. Marque **Publicada** (e **Destaque na Home** se quiser) e salve.

## Em lote (CSV)
1. Copie `docs/modelo-camisas.csv` e preencha uma linha por camisa (Excel/Google Sheets, salvar como CSV). A coluna `video_url` é opcional.
2. `/admin/importar` > envie o CSV. As camisas entram como **rascunho** com ilustração provisória.
3. Em `/admin/camisas`, abra cada uma, envie a ilustração original e publique.
Importar o mesmo slug de novo atualiza a camisa existente.

Categorias válidas: `home` (titular), `away` (reserva), `third` (terceiro).
