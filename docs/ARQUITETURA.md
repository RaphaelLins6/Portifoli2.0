# Arquitetura do site

Como o site é feito, como ele roda e por que cada escolha foi feita. Estado em 01/01/2027, conferido no commit `a1cb3cf`.

## Resumo

- **O que é:** meu site de serviços de TI, em [raphaellins.com.br](https://raphaellins.com.br).
- **Tecnologia:** Blazor em .NET 10, com CSS e JavaScript próprios.
- **Onde roda:** em um container Docker, numa VM Linux do meu home lab (Proxmox).
- **Como chega à internet:** pelo Cloudflare Tunnel, sem porta aberta no roteador.
- **Como atualiza:** o que entra na `main` vai ao ar sozinho em poucos minutos.
- **O que não tem:** banco de dados, login e área restrita. O código não grava dados de visitantes.

## Visão geral

```mermaid
flowchart LR
    V[Visitante] -->|HTTPS| CF[Cloudflare<br/>DNS e proxy]
    subgraph casa[Home lab]
        subgraph vm[VM Linux com Docker]
            T[Container cloudflared]
            S[Container site<br/>.NET, porta 8080]
            C[cron + script de deploy]
        end
    end
    T -->|conexão de saída| CF
    T -->|HTTP, porta 8000 da VM| S
    C -->|busca a main| GH[GitHub]
    C -->|monta, testa e troca| S
```

O caminho de uma visita:

1. O navegador abre `https://raphaellins.com.br` e chega à Cloudflare.
2. A Cloudflare envia o pedido pelo túnel, uma conexão que a própria VM abriu de dentro para fora.
3. O container `cloudflared` repassa o pedido para a porta 8000 da VM.
4. O Docker liga a porta 8000 da VM à porta 8080 do container `site`.
5. O ASP.NET Core confere o domínio pedido, monta a página e responde.

## Páginas

| Página | Endereço | Conteúdo | Modo |
|---|---|---|---|
| Início | `/` | Apresentação, serviços, forma de trabalho e projetos | HTML do servidor |
| Serviços | `/servicos` | Os 6 serviços em detalhe, com link de orçamento | HTML do servidor |
| Projetos | `/projetos` | Os 4 projetos, com filtro | Interativo |
| Sobre | `/sobre` | Trajetória, competências e formação | HTML do servidor |
| Contato | `/contato` | Canais e formulário que monta a mensagem do WhatsApp | Interativo |

Há ainda duas páginas de apoio: `/Error` (erro no servidor) e `/not-found` (endereço inexistente, com status 404).

### Serviços anunciados

1. Servidor para empresas
2. Suporte e gestão de TI
3. Backup e recuperação de dados
4. Manutenção de computadores
5. Criação de sites
6. Programação sob medida

### Projetos apresentados

| Projeto | Filtro |
|---|---|
| Servidor próprio (home lab) | Servidores |
| Arena Virtual | Programação |
| Este site | Programação |
| Ferramenta de diagnóstico (CLI) | Programação |

Os textos ficam direto nos arquivos `.razor`. Os serviços aparecem em três lugares: `Home.razor`, `Servicos.razor` e na lista do formulário em `Contato.razor`. Ao mudar um serviço, é preciso mudar os três.

## Como o Blazor funciona aqui

O site usa o modelo Blazor Web App, com dois modos:

- **HTML do servidor:** Início, Serviços e Sobre. O servidor monta o HTML e envia pronto.
- **Interativo no servidor (`InteractiveServer`):** Projetos e Contato. Depois de carregar, a página abre uma conexão contínua (WebSocket, em `/_blazor`). Cada clique ou tecla vai ao servidor, que devolve só o que mudou na tela.

Por isso o site precisa de um processo .NET sempre ligado. Se o container reinicia, quem está em Projetos ou Contato perde a conexão e vê o aviso de reconexão.

### Formulário de contato

1. O visitante preenche nome, serviço e mensagem.
2. O botão só vira link depois que ele marca o consentimento.
3. O link abre o WhatsApp com o texto pronto, e o visitante envia por lá.

O texto digitado passa pelo servidor, na memória, porque a página é interativa. O código não grava esse texto em arquivo nem em banco.

### O que a Cloudflare acrescenta

No site público, o navegador também tenta carregar um script de medição de visitas da Cloudflare (`static.cloudflareinsights.com`). Ele não está neste repositório: a Cloudflare o insere na página, e a opção fica no painel dela.

## Visual e efeitos

- **Cores:** azul-marinho `#0B1E3A`, grafite `#111827`, laranja `#F97316` e azul tech `#38BDF8`, definidas no começo do `wwwroot/app.css`.
- **Base:** Bootstrap 5.3.3, só o CSS, guardado no próprio repositório.
- **Cubo 3D:** só CSS. Fica oculto em telas de até 720 px.
- **Partículas, tilt, reveal, botão magnético e barra de progresso:** em `wwwroot/interactions.js`, sem biblioteca.
- **Telas de toque:** o tilt e o botão magnético ficam desligados. As partículas continuam.
- **Movimento reduzido no sistema:** o cubo e as partículas ficam mais lentos, e o conteúdo aparece sem animação de entrada.
- **Troca de página:** o script revarre a tela quando o Blazor troca o conteúdo, para os efeitos não pararem.

## Estrutura do código

| Arquivo | Função |
|---|---|
| `Program.cs` | Inicia a aplicação e configura as proteções |
| `appsettings.json` | Nível de log e domínios aceitos (`AllowedHosts`) |
| `Components/App.razor` | HTML base: cabeçalho, estilos e scripts |
| `Components/Routes.razor` | Liga cada endereço à sua página |
| `Components/Layout/` | Menu, rodapé e aviso de reconexão |
| `Components/Pages/` | Uma página por arquivo |
| `wwwroot/` | CSS, JavaScript, favicon e Bootstrap |
| `Dockerfile` | Receita da imagem |

O projeto não usa pacotes NuGet além do que já vem no .NET.

## Container

O `Dockerfile` tem duas etapas:

1. **Montagem:** usa a imagem `sdk:10.0` para compilar e publicar o site.
2. **Execução:** usa a imagem `aspnet:10.0`, menor, só com o resultado da etapa 1.

O container escuta na porta 8080, roda com um usuário sem privilégios e não usa volume. Nada dentro dele precisa ser salvo: se for apagado, o código do GitHub monta outro igual.

Na VM, ele sobe com `--restart unless-stopped -p 8000:8080`.

## Deploy

```mermaid
flowchart TD
    A[Push ou PR mesclado na main] --> B[cron da VM, a cada 2 minutos]
    B --> C{Commit novo?}
    C -->|Não| D[Não faz nada]
    C -->|Sim| E[Monta a imagem nova<br/>site atual segue no ar]
    E -->|falhou| K[Marca o commit e mantém o site atual]
    E --> F[Sobe a imagem na porta 8001, só na VM]
    F --> G{Página inicial responde 200?}
    G -->|Não| K
    G -->|Sim| H[Troca o container na porta 8000]
    H --> I{Responde 200?}
    I -->|Sim| J[Atualizado]
    I -->|Não| L[Volta a imagem anterior e marca o commit]
```

- O script (`atualiza-site.sh`) fica **só na VM**. Ele não está neste repositório.
- Na troca, o site fica fora do ar por alguns segundos.
- O teste só confere se a página inicial responde 200. Erro visual ou de texto passa.
- A atualização normal foi confirmada na VM, de ponta a ponta, com o commit `a1cb3cf`.
- **Não testado na VM:** os caminhos de falha e a volta automática. Eles só passaram em teste com Docker simulado.

## Por que assim

| Escolha | Motivo | Custo |
|---|---|---|
| Blazor | É a stack que eu aprofundo (C#/.NET), e o site também serve de portfólio | Projetos e Contato dependem de conexão contínua |
| VM no home lab | Sem mensalidade de hospedagem e com controle total | O site só fica no ar com a VM ligada, com energia e internet |
| Docker | O mesmo ambiente no PC e na VM, e troca de versão simples | Exige manter as imagens atualizadas |
| Cloudflare Tunnel | Publica o site sem abrir porta no roteador | O site depende da Cloudflare |
| A VM busca a atualização | Nenhuma porta aberta e nenhum segredo no GitHub | O resultado aparece no log da VM, não no GitHub |
| Não usar runner do GitHub | O repositório é público, e um PR de fora poderia tentar rodar código na VM. O GitHub desaconselha esse uso | Sem histórico de deploy no GitHub |

Fontes: [Cloudflare Tunnel](https://developers.cloudflare.com/tunnel/) e [uso seguro do GitHub Actions](https://docs.github.com/en/actions/reference/security/secure-use).
