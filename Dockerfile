FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY . .
RUN dotnet publish RaphaelLins.Site.csproj -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
EXPOSE 8080
# Atrás do Cloudflare Tunnel, o app usa os headers do proxy para saber que o
# visitante está em HTTPS e enviar o HSTS.
ENV ASPNETCORE_FORWARDEDHEADERS_ENABLED=true
# Usuário sem privilégios que já vem na imagem do .NET.
USER $APP_UID
ENTRYPOINT ["dotnet", "RaphaelLins.Site.dll"]
