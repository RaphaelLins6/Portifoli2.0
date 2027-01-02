# 🌐 SITE PESSOAL — RAPHAEL LINS

## 📝 Descrição

Site pessoal de serviços de TI desenvolvido em **Blazor (.NET 10)**, com visual próprio em azul-marinho, grafite e laranja e efeitos interativos em 3D. Apresenta meus serviços, projetos e trajetória, com contato direto pelo WhatsApp.

**No ar em [raphaellins.com.br](https://raphaellins.com.br).**

O site roda em um container **Docker** no meu servidor caseiro (Proxmox), sem mensalidade de hospedagem. Ele chega à internet pelo **Cloudflare Tunnel**, sem porta aberta no roteador, e se atualiza sozinho a cada mudança na `main`.

---

## 📚 Documentação

- **[Arquitetura](docs/ARQUITETURA.md):** páginas, serviços, como o site roda e por que cada escolha foi feita.

---

## ✨ Funcionalidades Principais

- **Página Inicial:** apresentação, provas de experiência, serviços em destaque e projetos.
- **Serviços:** 6 frentes detalhadas com entregáveis — servidor para empresas, suporte e gestão de TI, backup e recuperação, manutenção de computadores, criação de sites e programação.
- **Projetos:** grade com filtros funcionais (Todos / Servidores / Programação) — home lab, Arena Virtual, este site e ferramenta de diagnóstico.
- **Sobre:** trajetória profissional desde 2018, linha do tempo e formação.
- **Contato:** formulário que monta a mensagem e abre o WhatsApp, com consentimento.
- **Efeitos interativos:** cubo 3D girando no topo da Home, fundo de partículas, cartões com tilt 3D seguindo o mouse e animações ao rolar a página — tudo em CSS/JS puro, sem biblioteca. Em telas de toque, o tilt fica desligado; em telas pequenas, o cubo some.

---

## 🛠️ Tecnologias e Ferramentas

- **Linguagem:** C# (.NET 10)
- **Framework:** Blazor (ASP.NET Core)
- **Front-end:** HTML, CSS e JavaScript puro (efeitos 3D sem biblioteca)
- **Infraestrutura:** Docker, Proxmox VE, Ubuntu Server, Cloudflare Tunnel
- **Deploy:** automático, com um script que a VM roda a cada 2 minutos
- **Versionamento:** Git e GitHub
- **Desenvolvimento assistido por IA**, com revisão, testes e validação manual de todo o código

---

## 📂 Estrutura do Projeto

A organização das pastas segue o padrão do Blazor, separando páginas, layout e arquivos estáticos:

```
RaphaelLins.Site/
│
├── Components/
│   ├── Layout/              # Cabeçalho, menu e rodapé
│   ├── Pages/               # Início, Serviços, Projetos, Sobre e Contato
│   └── App.razor            # Estrutura base da aplicação
│
├── docs/                    # Arquitetura do site
│
├── wwwroot/
│   ├── app.css              # Estilos e efeitos visuais
│   ├── interactions.js      # Tilt 3D, partículas e animações
│   └── favicon.svg / .png   # Ícone da aba
│
├── Dockerfile               # Receita do container
├── Program.cs               # Ponto de entrada e proteções da aplicação
├── appsettings.json         # Log e domínios aceitos
└── RaphaelLins.Site.csproj  # Arquivo de projeto .NET
```

---

## 🔍 Explicação dos Diretórios

- **Components/Pages:** cada arquivo `.razor` é uma página do site. É onde ficam os textos e a estrutura de cada tela.
- **Components/Layout:** o que se repete em todas as páginas — cabeçalho fixo com menu, botão de WhatsApp e rodapé.
- **wwwroot:** arquivos servidos direto ao navegador. O `app.css` guarda o visual e o `interactions.js`, os efeitos.
- **Dockerfile:** a receita que empacota o site em um container, para rodar igual em qualquer servidor.
- **Program.cs:** o ponto de partida onde a aplicação nasce, com as proteções de segurança.

---

## ⚙️ Requisitos

- **.NET SDK 10.0+** (para rodar localmente).
- **Docker** (opcional, para rodar em container como em produção).

---

## 🚀 Como Compilar e Rodar

1 - Certifique-se de ter o SDK do .NET instalado.

2 - Abra o terminal na pasta raiz do projeto.

3 - Para rodar localmente, com recarregamento automático ao salvar:

```
dotnet watch run
```

4 - Abra no navegador o endereço que o terminal mostrar (ex.: `http://localhost:5126`).

5 - Para rodar em container:

```
docker build -t raphael-lins-site .
docker run -d --name site --restart unless-stopped -p 8080:8080 raphael-lins-site
```

Depois é só abrir `http://localhost:8080`. Use `localhost` mesmo: pelo IP da máquina o site responde 400, porque só aceita o domínio e `localhost`.
