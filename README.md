# Tellure · Gestão

Sistema de gestão da Tellure (Kavah Labs), em gestao.tellure.store.

- `index.html`: tela de login e carregamento do sistema. Depois do login, a página do sistema vem da tabela `app_fonte` do Supabase "tellure" e os dados da tabela `app_estado`.
- `sw.js`: entrega fotos e PDFs (`/_blob/<id>`) a partir do bucket privado `arquivos` do Supabase.
- IA do assistente: função `gestao-api` no Supabase.
