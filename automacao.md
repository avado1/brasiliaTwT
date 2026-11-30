# Automação das Redes Sociais — BrasiliaTwT

Workflow de agendamento, publicação cruzada, relatórios e radar de trends para TikTok, Instagram e X.

**Estado em 30/11/2026:** 2FA ativo em todas as redes, conta e marca criadas no Metricool, conector do Metricool ligado ao Claude. Facebook e Instagram conectados ao Metricool; TikTok (conta pessoal) a confirmar; X não conectado.

> **Regra de ouro:** este repositório é **público**. Nada de senhas, tokens, códigos de recuperação, emails de login ou listas de quem tem acesso aqui. Isso tudo fica no **Bitwarden**.

---

## ✅ Checklist

| Item | Status | Responsável | Notas |
|------|--------|-------------|-------|
| Criar conta no Metricool | ✅ Feito (30/11) | Antonio | Conferir se o 2FA da conta Metricool está ativo; credencial no Bitwarden, coleção "Automação" |
| 2FA em todas as redes (TikTok, Instagram, X, Meta Business Suite) | ✅ Feito (30/11) | Antonio | |
| Conector do Metricool no Claude | ✅ Feito (30/11) | Antonio | Permite ao Claude ler a marca e criar rascunhos (ver seção abaixo) |
| Conectar Facebook + Instagram | ✅ Feito (30/11) | Antonio | Pelo perfil do Facebook que administra a Página; Instagram vinculado a essa Página |
| Conectar X | ☐ Pendente | | Conexão por OAuth |
| Conectar TikTok | ⚠️ A confirmar | Antonio | Conta pessoal conectada em 30/11; conta empresarial dá estatísticas completas |
| Configurar fluxo de aprovação | ☐ Pendente | | Rascunho → revisão → agendado |
| Ativar relatório semanal por email | ☐ Pendente | | Toda segunda |
| Radar de trends (GitHub Action) | ✅ No repo | | Roda toda segunda, ver seção abaixo |
| Pautas do radar viram rascunhos no Metricool | ✅ Testado (30/11) | Claude | 3 rascunhos de Facebook criados a partir do radar |
| Ativar Issues no repositório | ☐ Pendente | Antonio | Settings → General → Features → Issues. Sem isso o radar não abre a issue (o relatório fica no resumo da execução) |

---

## 🧭 Visão geral

| O que | Como | Onde |
|-------|------|------|
| Agendamento e publicação cruzada | Um post criado uma vez, adaptado por rede, com horário marcado | Metricool |
| Aprovação | Ninguém publica sem segundo olhar | Metricool |
| Relatório semanal | Alcance, seguidores e melhores posts por rede, por email | Metricool |
| Radar de trends | Issue semanal com assuntos em alta e notícias do DF | GitHub Actions (este repo) |

**Por que uma ferramenta pronta e não código próprio:** as APIs oficiais são difíceis de usar sozinho. A do X é paga, a de publicação do TikTok exige auditoria do app e a do Instagram exige app aprovado na Meta. O Metricool já é parceiro dessas redes. Alternativa equivalente: Buffer. Confira preços e limites no site antes de assinar (o plano gratuito serve para testar).

### Fases

| Fase | O que entra | Código? |
|------|-------------|---------|
| 1 | Metricool + Instagram + X + TikTok, calendário, aprovação, relatório semanal | Não |
| 2 | Radar de trends semanal | Sim (já incluído: `scripts/radar_trends.py`) |
| 3 | Pautas do radar viram rascunhos no Metricool, revisados por uma pessoa | Não (Claude + conector) |

---

## 🛠️ Fase 1 — Passo a passo

1. **Conta no Metricool**
   - Crie a conta com o email da equipe (não um pessoal).
   - Gere a senha no Bitwarden e salve o item na coleção "Automação".
   - Ative o 2FA da conta (app autenticador). Guarde a chave TOTP e os códigos de recuperação no mesmo item do Bitwarden.
2. **Membros**
   - Convide cada pessoa com usuário próprio. Nada de login compartilhado.
   - Papéis: quem cria posts = editor; quem aprova = 1–2 pessoas com papel de aprovação/admin.
3. **Conectar as redes** (sempre pelo botão "Conectar" de cada rede, que abre o login oficial dela)
   - **Instagram:** precisa ser conta profissional ligada a uma Página no Meta Business Suite. Conecte pelo login do Facebook/Meta.
   - **X:** conecte pelo login do X e autorize o app.
   - **TikTok:** conecte pelo login do TikTok (o 2FA vai pedir o código). Prefira conta Business/Creator para liberar agendamento automático de vídeo.
4. **Fluxo de aprovação**
   - Ative a aprovação de posts: o editor salva como rascunho/pendente, o aprovador revisa e agenda.
   - Observação: o fluxo de "enviar para revisão" com revisores do Metricool depende de plano com gestão de equipe. No plano gratuito, use rascunhos: ninguém agenda um rascunho sem abrir e revisar.
   - Combine um prazo (ex.: posts da semana aprovados até sexta).
5. **Calendário**
   - Use os pilares da [linha editorial](./strategy.md): DF & Entorno, Política Local, Eventos & Cultura.
   - Ao criar um post, adapte o texto por rede (limite de caracteres do X, hashtags do Instagram).
6. **Relatório semanal**
   - Programe o relatório automático para segunda de manhã, enviado ao email da equipe.

---

## 📡 Radar de trends (GitHub Actions)

Arquivos: [`scripts/radar_trends.py`](./scripts/radar_trends.py) e [`.github/workflows/radar-trends.yml`](./.github/workflows/radar-trends.yml).

- **Quando roda:** toda segunda às 9h (Brasília). Também dá para rodar na hora em **Actions → Radar de trends → Run workflow**.
- **O que faz:** busca os assuntos em alta no Google Trends (DF, ou Brasil se o DF vier vazio) e notícias dos últimos 7 dias sobre Brasília/DF no Google News, e abre uma issue com o label `radar-trends`. O radar da semana anterior, se ainda estiver aberto, é fechado.
- **Uso:** levar a issue para a reunião de pauta, escolher 1–3 pautas e passar para o calendário no Metricool.
- **Segurança:** usa só RSS público e o `GITHUB_TOKEN` temporário que o GitHub gera em cada execução. Nenhum secret precisa ser cadastrado.
- **Site de acompanhamento:** as issues `radar-trends` não entram na contagem de progresso do site (`docs/app.js` as ignora).
- **Sem Issues:** se as Issues do repositório estiverem desativadas, a execução não falha; o relatório fica no resumo e no artifact `radar-trends` da execução.
- **Rodar localmente:** `python3 scripts/radar_trends.py` (só precisa de Python 3, sem dependências).
- **Atenção:** o GitHub pausa agendamentos depois de 60 dias sem atividade no repositório. Se o radar parar, reative em Actions.

---

## 🤖 Do radar ao Metricool (rascunhos com o Claude)

O conector do Metricool no Claude permite transformar as pautas do radar em **rascunhos** no calendário. Rascunho não é publicado nem agendado: só vira post quando uma pessoa abre, revisa e agenda no Metricool.

| Passo | Quem | Onde |
|-------|------|------|
| 1. Radar abre a issue da semana (segunda, 9h) | GitHub Actions | Issues `radar-trends` |
| 2. Ler a issue e escolher 1–3 pautas dentro dos pilares | Claude (ou a equipe) | Projeto no Claude |
| 3. Criar um rascunho por pauta, texto adaptado por rede, no melhor horário da rede | Claude, via conector | Metricool → Planejamento |
| 4. Revisar, ajustar, colocar a mídia e agendar | Pessoa da equipe | Metricool |

**Regras:**
- O Claude só cria rascunhos. Nunca agenda nem publica sem aprovação de uma pessoa.
- Instagram e TikTok exigem imagem ou vídeo; o rascunho vai com o texto e a sugestão de mídia, e a mídia entra na revisão.
- Pautas de política local passam por checagem de fato antes de agendar (ver [legal-ethics.md](./legal-ethics.md)).
- O conector é autorizado na conta do Claude de quem o conectou, não fica neste repositório. Para revogar: desconectar o Metricool nas configurações de conectores do Claude.

---

## 🔐 Segurança

| Regra | Por quê |
|-------|---------|
| Redes conectadas só por OAuth | A ferramenta nunca recebe a senha das contas |
| Login da ferramenta com 2FA, credencial no Bitwarden | É uma chave para todas as redes ao mesmo tempo |
| Um usuário por pessoa, menor acesso possível | Dá para remover alguém sem trocar senhas |
| Tokens e chaves de API: Bitwarden + GitHub Actions secrets | O repositório é público; nunca commitar tokens |
| Ativar secret scanning e push protection no repo | Bloqueia um token commitado por engano |
| Revisão trimestral dos apps conectados | Remove acessos esquecidos |

**Se a ferramenta for comprometida:**
1. Revogar o acesso dela em cada rede (Instagram/Meta: Configurações → Apps e sites; X: Configurações → Segurança → Apps conectados; TikTok: Configurações → Segurança → Apps; e o conector do Metricool no Claude).
2. Trocar a senha e o 2FA do login da ferramenta (atualizar no Bitwarden).
3. Conferir posts agendados e publicados nas últimas horas.

### Revisão trimestral

| Data | Quem revisou | Apps removidos | Notas |
|------|--------------|----------------|-------|
|  |  |  |  |

---

---

*Última atualização: 2026-11-30*
