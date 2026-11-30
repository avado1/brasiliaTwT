# Automação das Redes Sociais — BrasiliaTwT

Workflow de agendamento, publicação cruzada, relatórios e radar de trends para TikTok, Instagram e X.

> **Regra de ouro:** este repositório é **público**. Nada de senhas, tokens, códigos de recuperação, emails de login ou listas de quem tem acesso aqui. Isso tudo fica no **Bitwarden**.

---

## ✅ Checklist

| Item | Status | Responsável | Notas |
|------|--------|-------------|-------|
| Criar conta no Metricool com 2FA | ☐ Pendente | | Credencial no Bitwarden, coleção "Automação" |
| Conectar Instagram (via Meta Business Suite) | ☐ Pendente | | Conexão por OAuth, sem senha na ferramenta |
| Conectar X | ☐ Pendente | | Conexão por OAuth |
| Conectar TikTok | ⛔ Bloqueado | | **Só depois do 2FA do TikTok ativo** |
| Configurar fluxo de aprovação | ☐ Pendente | | Rascunho → revisão → agendado |
| Ativar relatório semanal por email | ☐ Pendente | | Toda segunda |
| Radar de trends (GitHub Action) | ☐ Pendente | | Já no repo, ver seção abaixo |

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
| 1 | Metricool + Instagram + X, calendário, aprovação, relatório semanal | Não |
| 2 | TikTok, **somente depois do 2FA ativo** | Não |
| 3 | Radar de trends semanal | Sim (já incluído: `scripts/radar_trends.py`) |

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
   - **TikTok:** ⛔ não conecte ainda (veja o aviso abaixo).
4. **Fluxo de aprovação**
   - Ative a aprovação de posts: o editor salva como rascunho/pendente, o aprovador revisa e agenda.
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
- **Rodar localmente:** `python3 scripts/radar_trends.py` (só precisa de Python 3, sem dependências).
- **Atenção:** o GitHub pausa agendamentos depois de 60 dias sem atividade no repositório. Se o radar parar, reative em Actions.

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
1. Revogar o acesso dela em cada rede (Instagram/Meta: Configurações → Apps e sites; X: Configurações → Segurança → Apps conectados; TikTok: Configurações → Segurança → Apps).
2. Trocar a senha e o 2FA do login da ferramenta (atualizar no Bitwarden).
3. Conferir posts agendados e publicados nas últimas horas.

### Revisão trimestral

| Data | Quem revisou | Apps removidos | Notas |
|------|--------------|----------------|-------|
|  |  |  |  |

---

## ⚠️ TikTok sem 2FA

O TikTok é a única conta ainda sem 2FA. **Não conecte o TikTok a nenhuma ferramenta até o 2FA estar ativo.** Um app conectado é mais uma porta de entrada, e uma conta sem 2FA é a mais fácil de ser tomada. Até lá, os posts do TikTok podem ser planejados no calendário e publicados à mão.

---

*Última atualização: 2026-11-30*
