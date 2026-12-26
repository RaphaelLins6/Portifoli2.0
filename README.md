# 🌐 SITE PESSOAL — RAPHAEL LINS

## 📝 Descrição

Site pessoal de serviços de TI desenvolvido em **Blazor (.NET 10)**, com visual próprio em azul-marinho, grafite e laranja e efeitos interativos em 3D. Apresenta meus serviços, projetos e trajetória, com contato direto pelo WhatsApp.

O site roda em um container **Docker** no meu servidor caseiro (Proxmox), 24/7, sem custo de hospedagem.

---

## ✨ Funcionalidades Principais

- **Página Inicial:** apresentação, provas de experiência, serviços em destaque e projetos.
- **Serviços:** 6 frentes detalhadas com entregáveis — servidor para empresas, suporte e gestão de TI, backup e recuperação, manutenção de computadores, criação de sites e programação.
- **Projetos:** grade com filtros funcionais (Todos / Servidores / Programação) — home lab, Arena Virtual, este site e ferramenta de diagnóstico.
- **Sobre:** trajetória profissional desde 2018, linha do tempo e formação.
- **Contato:** formulário que monta a mensagem e abre o WhatsApp, com consentimento.
- **Efeitos interativos:** cubo 3D girando no topo da Home, fundo de partículas, cartões com tilt 3D seguindo o mouse e animações ao rolar a página — tudo em CSS/JS puro, sem biblioteca, e desligando sozinho no celular.

---

## 🛠️ Tecnologias e Ferramentas

- **Linguagem:** C# (.NET 10)
- **Framework:** Blazor (ASP.NET Core)
- **Front-end:** HTML, CSS e JavaScript puro (efeitos 3D sem biblioteca)
- **Infraestrutura:** Docker, Proxmox VE, Ubuntu Server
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
├── wwwroot/
│   ├── app.css              # Estilos e efeitos visuais
│   └── interactions.js      # Tilt 3D, partículas e animações
│
├── Dockerfile               # Receita do container
├── Program.cs               # Ponto de entrada da aplicação
└── RaphaelLins.Site.csproj  # Arquivo de projeto .NET
```

---

## 🔍 Explicação dos Diretórios

- **Components/Pages:** cada arquivo `.razor` é uma página do site. É onde ficam os textos e a estrutura de cada tela.
- **Components/Layout:** o que se repete em todas as páginas — cabeçalho fixo com menu, botão de WhatsApp e rodapé.
- **wwwroot:** arquivos servidos direto ao navegador. O `app.css` guarda o visual e o `interactions.js`, os efeitos.
- **Dockerfile:** a receita que empacota o site em um container, para rodar igual em qualquer servidor.
- **Program.cs:** o ponto de partida onde a aplicação nasce e configura o ambiente de execução.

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

5 - Para rodar em container, como no meu servidor:

```
docker build -t raphael-lins-site .
docker run -d --name site --restart unless-stopped -p 8080:8080 raphael-lins-site
```

Depois é só abrir `http://localhost:8080`.
