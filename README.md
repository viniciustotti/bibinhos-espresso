# Bibinho's Espresso

Guia diário de espresso (PWA mobile-first e 100% offline) calibrado para **Breville Bambino (54mm)** e **Eureka Mignon Zero 55S (escala 0–19)**.

## Funcionalidades

- **Preparar**: grão ativo com regulagem da Eureka em destaque, 6 receitas clássicas (*Flat White*, *Espresso Duplo*, *Cortado*, *Latte*, *Long Black*, *Iced Latte*), checklist interativo, cronômetro circular com mudança de cor por zona (`<25s` cinza, `25–32s` verde, `>32s` laranja) e **Screen Wake Lock API** para manter a tela acesa durante o preparo.
- **Meus Grãos**: cadastro de grãos com cálculo automático do ponto de partida baseado no Zero Real (*Chirp Point*) + nível de torra (`clara +1.5`, `média +2.0`, `escura +2.5`) e ajuste fino (`-0.5`, `-0.1`, `+0.1`, `+0.5`).
- **Ajustar (Dial-in)**: assistente de calibragem por tempo, rendimento e sabor com atualização direta no grão ativo e histórico de extrações.
- **Setup & Calibração**: configuração de máquina/moedor, ajuste do Zero Real, guia de instalação PWA (Android/iOS) e backup/restauração JSON validado.

## Stack

- Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS
- Persistência local isolada em `src/services/storageService.ts` (`localStorage`) pronta para migração futura
- PWA instalável (`public/manifest.json` + `public/sw.js`)
- Testes unitários com Jest + Testing Library e E2E com Playwright

## Comandos

```bash
npm run dev        # Servidor local
npm run validate   # lint + typecheck + unit tests + build + E2E Playwright
npm run lint       # ESLint
npm run typecheck  # TypeScript
npm run test       # Jest
npm run test:e2e   # Playwright
npm run build      # Build de produção (Vercel)
npm run build:pages # Export estático com basePath /bibinhos-espresso para GitHub Pages
```

## Publicação (GitHub Pages)

- URL: `https://viniciustotti.github.io/bibinhos-espresso/`
- Publicado a partir da branch `gh-pages` (build estático gerado por `npm run build:pages` + `.nojekyll`).
