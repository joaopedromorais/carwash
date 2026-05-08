### Setup WhatsApp Cloud API (Meta)

#### 1) Criar app no Meta for Developers
1. Acesse https://developers.facebook.com/
2. Crie um app do tipo **Business**.
3. Adicione o produto **WhatsApp**.

#### 2) Coletar credenciais
No painel do WhatsApp, obtenha:
- **Phone Number ID**
- **WhatsApp Business Account ID**
- **Temporary/Permanent Access Token**

#### 3) Configurar webhook (recomendado)
1. Informe URL de webhook no painel Meta.
2. Defina um `verifyToken` e use o mesmo valor na aplicação.

#### 4) Salvar configuração por tenant
No sistema:
- `/settings/whatsapp`
- Preencha os campos
- Salve a configuração

#### 5) Testar envio
Pelo painel:
- Usar card “Teste de Envio”

Pela CLI:
```bash
npm run whatsapp:test -- --tenant=default --to=11999999999 --message="Teste"
```

#### Observações importantes
- Número de destino deve estar no formato com DDI (Brasil: `55` + DDD + número).
- Em ambiente de teste da Meta, somente números permitidos recebem mensagem.
- Para produção, gere token permanente e revise permissões do app.
