# NaMesa — painel de gestão

Frontend React + TypeScript do NaMesa. A tela de login é única para os perfis `ADMIN`, `OWNER` e `EMPLOYEE`.

## Desenvolvimento

```bash
npm install
npm run dev
```

O Vite encaminha `/api` para `http://localhost:8080`. Inicie a API `namesa` nessa porta. O login chama `POST /api/v1/auth/login` com `{ email, password }`; a sessão é mantida em cookie HttpOnly. Em seguida, `GET /api/v1/auth/me` retorna o usuário e seu `accessProfile`. O logout chama `GET /api/v1/auth/csrf` e `POST /api/v1/auth/logout`.

## Rotas por perfil

| Perfil | Páginas |
| --- | --- |
| `ADMIN` | `/admin`, `/admin/users`, `/admin/settings` |
| `OWNER` | `/owner`, `/owner/menu`, `/owner/orders`, `/owner/team`, `/owner/settings` |
| `EMPLOYEE` | `/employee`, `/employee/menu` |

As permissões de navegação estão em `src/routes.ts`. Acesso sem sessão vai para `/login`; uma URL de outro perfil redireciona para a página inicial do usuário. O backend continua responsável por autorizar cada endpoint de dados. Os painéis são estruturas de tela e não apresentam dados fictícios como se fossem reais.

Os tokens visuais de `src/tokens.css` seguem a proposta do design system NaMesa v0.1.
