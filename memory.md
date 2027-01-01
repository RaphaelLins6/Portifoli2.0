# Memória do projeto

## Projeto
- Estamos finalizando meu site pessoal de serviços de TI, em Blazor (.NET 10), projeto RaphaelLins.Site, editado no VS Code e sincronizado pelo GitHub (RaphaelLins6/Portifoli2.0).
- Sou Raphael Lins, técnico de TI de Brasília, formado em Ciência da Computação (UDF) e pós-graduando em Engenharia de Software com práticas DevOps. O site anuncia meus serviços para atender de forma autônoma: servidor para empresas, manutenção de computadores, criação de sites, programação, suporte e gestão de TI e backup/recuperação de dados.
- O site tem 5 páginas (Início, Serviços, Projetos, Sobre e Contato), 6 serviços e 4 projetos (home lab, Arena Virtual, o próprio site e FerramentaDeCLI). O contato monta mensagem para o WhatsApp.

## Identidade visual aprovada (não mudar sem eu pedir)
- Azul-marinho #0B1E3A, grafite #111827, laranja #F97316 e azul tech #38BDF8, tema escuro, seções numeradas e palavra em itálico serifado laranja nos títulos.
- Efeitos interativos leves aprovados: cubo 3D em CSS, partículas, tilt, reveal, botão magnético e barra de progresso. Sem WebGL pesado, sem bloquear cliques, funcionando após navegar entre páginas e desacelerando com prefers-reduced-motion.

## Estado e próximos passos
- O site roda em Docker numa VM do meu home lab (Proxmox), só na rede local e via Tailscale. Ainda não está publicado na internet.
- Próximos passos: aplicar conteúdo/visual aprovados, commit e push no GitHub, configurar CI/CD e publicar com Cloudflare Tunnel + domínio.

## Fatos reais utilizáveis
- Supervisor de TI no Grupo PLT. São fatos separados, nunca juntar:
  - 1 pessoa supervisionada e gestão da operação.
  - Backlog de ~3 semanas zerado ao chegar.
  - Mais de 1.000 chamados ao longo de toda a atuação.
- Co-fundador de empresa de serviços de TI como MEI.
- Home lab próprio com Proxmox, Docker, VPN e monitoramento.

## Verificação de segurança
Ferramentas gratuitas para este caso (app C#/.NET feito com assistência de IA):
1. **Semgrep** (versão community, open source): scanner estático que procura injeção de SQL, XSS, uso inseguro de autenticação e outros padrões conhecidos. Roda local ou no CI.
2. **Gitleaks**: procura chaves de API, senhas e tokens no código e no histórico do Git. É um dos problemas mais comuns em projetos feitos com IA.
3. **`dotnet list package --vulnerable`**: já vem no SDK do .NET e aponta pacotes NuGet com vulnerabilidades conhecidas.
4. **OWASP ZAP**: testa o app rodando, com headers ausentes, respostas inseguras e endpoints expostos. Usar em ambiente de teste, nunca em produção de terceiros.

Limite importante: scanners pegam padrões. Eles não sabem que um usuário não pode ver os dados de outro. O controle de acesso precisa de revisão manual e de testes com dois usuários diferentes. Fonte: [CodeRabbit](https://www.coderabbit.ai/secure.md)

Recomendação: usar Semgrep + Gitleaks + o comando do .NET como base e rodar o ZAP antes de publicar. O CodeRabbit gratuito pode ajudar a entender mudanças em PRs, mas não vale como verificação de segurança. Todo achado de ferramenta de IA, inclusive correção automática, precisa ser validado antes de ir para produção.
