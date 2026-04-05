# App Financeiro - React Native

Aplicativo financeiro para gerenciamento de gastos pessoais e familiares.

## Funcionalidades

- **Autenticação**: Login com email/senha e Google OAuth
- **Cartões**: Cadastro e gerenciamento de cartões de crédito
- **Dependentes**: Cadastro de membros da família
- **Categorias**: Organização de gastos por categorias com cores
- **Transações**: Registro de gastos com parcelas
- **Resumo**: Visualização de gastos por dependente

## Pré-requisitos

- Node.js >= 18
- React Native CLI
- Android Studio (para Android)
- Xcode (para iOS - apenas macOS)

## Instalação

1. Instale as dependências:
```bash
npm install
```

2. Para iOS, instale os pods (apenas macOS):
```bash
cd ios && pod install && cd ..
```

3. Inicie o Metro bundler:
```bash
npm start
```

4. Execute o aplicativo:
```bash
# Android
npm run android

# iOS (apenas macOS)
npm run ios
```

## Estrutura do Projeto

```
src/
├── App.tsx                 # Componente principal
├── components/             # Componentes reutilizáveis
│   ├── CartaoListTab.tsx
│   ├── CategoriaListTab.tsx
│   ├── DependenteListTab.tsx
│   ├── GastosPorDependenteList.tsx
│   └── TransacaoListTab.tsx
├── contexts/               # Gerenciamento de estado (Context API)
│   ├── AuthContext.tsx
│   ├── CartaoContext.tsx
│   ├── CategoriaContext.tsx
│   ├── DependenteContext.tsx
│   └── TransacaoContext.tsx
├── models/                 # Interfaces TypeScript
│   ├── Cartao.ts
│   ├── Categoria.ts
│   ├── Dependente.ts
│   ├── Transacao.ts
│   └── Usuario.ts
├── navigation/             # Navegação (React Navigation)
│   └── AppNavigator.tsx
├── screens/                # Telas do aplicativo
│   ├── CadastroScreen.tsx
│   ├── CategoriasScreen.tsx
│   ├── HomeScreen.tsx
│   ├── LoginScreen.tsx
│   └── SplashScreen.tsx
├── services/               # Serviços de API
│   └── api.ts
└── utils/                  # Utilitários
    └── formatters.ts
```

## Tecnologias Utilizadas

- **React Native** 0.73
- **TypeScript**
- **React Navigation** - Navegação
- **Context API** - Gerenciamento de estado
- **Axios** - Cliente HTTP
- **AsyncStorage** - Armazenamento local

## API

O aplicativo se conecta ao backend Azure:
```
https://app-financeiro-fphafveffahqesgg.brazilsouth-01.azurewebsites.net
```

Para desenvolvimento local, altere a URL em `src/services/api.ts`.

## Convertido de Flutter

Este projeto foi convertido do Flutter para React Native mantendo:
- Mesma estrutura de navegação
- Mesmos modelos de dados
- Mesma lógica de negócio
- Mesmos endpoints de API
